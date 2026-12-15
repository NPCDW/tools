<template>
  <div style="margin: 0;padding: 40px;display: flex;">
    <div style="margin-right: 40px;">
      <div style="margin-bottom: 40px">
        <span class="preview-control">
          <el-button type="primary" @click="renderPage(currentPage, scale + 0.25, rotate)" :disabled="loading || !pdfDoc">放大</el-button>
          <span>{{ (scale * 100) + '%' }}</span>
          <el-button type="primary" @click="renderPage(currentPage, scale - 0.25, rotate)" :disabled="loading || !pdfDoc">缩小</el-button>
        </span>

        <span class="preview-control">
          <el-input-number v-model="currentPage" :disabled="loading || !pdfDoc" @change="renderPage(currentPage, scale, rotate)" :min="pdfDoc ? 1 : 0" :max="total" />
          <span>/ {{ total }}</span>
        </span>

        <span class="preview-control">
          <el-button type="primary" @click="renderPage(currentPage, scale, rotate - 90)" :disabled="loading || !pdfDoc">旋转</el-button>
          <span>{{ rotate }}°</span>
        </span>
      </div>
      <div style="margin-bottom: 40px">
        <div style="margin-bottom: 10px">请选择导出图片选项</div>
        <div style="margin-bottom: 10px">
          <el-radio v-model="exportImgRadio" :label="0" >当前页</el-radio>
          <el-radio v-model="exportImgRadio" :label="1" >全部页</el-radio>
          <el-radio v-model="exportImgRadio" :label="2" >自定义范围</el-radio>
        </div>
        <div style="margin-bottom: 10px" v-if="exportImgRadio === 2">
          <el-input-number v-model="startPage" :min="1" :max="total"></el-input-number>
          <span> - </span>
          <el-input-number v-model="endPage" :min="1" :max="total"></el-input-number>
        </div>
        <div>
          <el-button @click="exportImg" :loading="exportImgButtonLoading" :disabled="loading || !pdfDoc" type="primary">导出图片</el-button>
        </div>
      </div>
    </div>
    <div v-if="!pdfDoc" style="border: #DDDDDD 3px dashed;width: 512px;height: 256px;position: relative">
      <div style="position: absolute;width: 100%;height: 100%;display: flex;flex-direction: column;justify-content: center">
        <span v-if="!loading" style="font-size: 40px;text-align: center;color: #AAAAAA;width: 100%;">+</span>
        <span v-if="loadError" role="alert" class="upload-error">{{ loadError }}</span>
        <span role="status" style="font-size: 15px;text-align: center;color: #AAAAAA;width: 100%;">{{ loading ? '正在读取 PDF…' : '点击选择 PDF，或将文件拖到这里' }}</span>
      </div>
      <input type="file" accept="application/pdf" aria-label="选择 PDF" :disabled="loading" @change="handlePdfUpload" style="position: absolute;width: 100%;height: 100%;top:0;left: 0;opacity: 0"/>
    </div>
    <div v-else class="canvas" :style="{height: height + 'px', width: width + 'px'}">
      <canvas ref="canvas" :height="height" :width="width">
      </canvas>
      <input type="file" accept="application/pdf" aria-label="更换 PDF" :disabled="loading || exportImgButtonLoading" @change="handlePdfUpload" style="position: absolute;width: 100%;height: 100%;top:0;left: 0;opacity: 0"/>
    </div>
  </div>
</template>

<script setup lang="ts">
import PDFJS, {pdfDoc} from 'pdfjs-dist';
import {saveAs} from 'file-saver';
import JSZip from 'jszip'
import {ref, nextTick} from "vue";

const loading = ref(false);
const loadError = ref('');
const pdfDoc = ref<pdfDoc | null>(null);
const currentPage = ref(1);
const total = ref(0);
const scale = ref(1);
const rotate = ref(0);
const height = ref(842);
const width = ref(595);
const exportImgRadio = ref(0);
const exportImgButtonLoading = ref(false);
const startPage = ref(1);
const endPage = ref(1);
const fileName = ref('');
const canvas = ref<HTMLCanvasElement | null>(null);
let previewVersion = 0;
let previewTask: { cancel(): void } | undefined;

// 快速缩放或切换文件时，旧的取页请求和绘制任务都应让位给最新预览。
function cancelPreview() {
  previewVersion++
  previewTask?.cancel()
  previewTask = undefined
}

function exportImg() : void {
  exportImgButtonLoading.value = true
  nextTick(() => {
    if (exportImgRadio.value === 0) {
      new Promise((resolve) => {
        canvasToImg(currentPage.value, scale.value, rotate.value, resolve)
      }).then((imgData) => {
        saveAs(imgData as Blob, fileName.value + '.' + currentPage.value + ".png");
        exportImgButtonLoading.value = false
      })
    } else {
      if (exportImgRadio.value === 1) {
        startPage.value = 1
        endPage.value = total.value
      }
      let allPromise = []
      let zip = new JSZip();
      let img = zip.folder(fileName.value);
      for (let i = startPage.value; i <= endPage.value; i++) {
        let promise = new Promise((resolve) => {
          canvasToImg(i, scale.value, rotate.value, resolve)
        }).then((imgData) => {
          img!.file(i + '.png', imgData);
        })
        allPromise.push(promise)
      }
      Promise.all(allPromise).then(() => {
        zip.generateAsync({type: "blob"}).then(content => saveAs(content, fileName.value + ".zip"));
        exportImgButtonLoading.value = false
      })
    }
  })
}

function canvasToImg(currentPage: number, scale: number, rotate: number, resolve: (value: unknown) => void) : void {
  pdfDoc.value!.getPage(currentPage).then((page) => {
    let viewport = page.getViewport({scale, rotation: rotate});

    let canvas = document.createElement('canvas');
    canvas.height = viewport.height;
    canvas.width = viewport.width;

    let renderContext = {
      canvasContext: canvas.getContext('2d')!,
      viewport: viewport
    };
    page.render(renderContext).promise.then(() => {
      canvas.toBlob((imgData) => {
        resolve(imgData)
      })
    });
  })
}

async function renderPage(currentPageTmp: number, scaleTmp: number, rotateTmp: number) {
  if (total.value <= 0) {
    return;
  }
  if (currentPageTmp < 1) {
    currentPageTmp = 1
  }
  if (currentPageTmp > total.value) {
    currentPageTmp = total.value
  }
  currentPage.value = currentPageTmp
  if (scaleTmp < 0.25) {
    return
  }
  scale.value = scaleTmp
  rotate.value = rotateTmp % 360
  cancelPreview()
  const version = previewVersion
  const page = await pdfDoc.value!.getPage(currentPageTmp)
  if (version !== previewVersion) return
  const viewport = page.getViewport({scale: scaleTmp, rotation: rotateTmp})
  height.value = viewport.height
  width.value = viewport.width
  await nextTick()
  if (version !== previewVersion || !canvas.value) return
  const task = page.render({canvasContext: canvas.value.getContext('2d')!, viewport})
  previewTask = task
  try {
    await task.promise
  } catch (error) {
    if (version === previewVersion) throw error
  } finally {
    if (previewTask === task) previewTask = undefined
  }
}

async function handlePdfUpload(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file || loading.value) return

  input.value = ''
  cancelPreview()
  loading.value = true
  loadError.value = ''
  pdfDoc.value = null
  total.value = 0
  try {
    const [data] = await Promise.all([file.arrayBuffer(), import('pdfjs-dist/build/pdf.worker.entry')])
    const pdf = await PDFJS.getDocument({
      data,
      cMapUrl: 'https://unpkg.zhimg.com/pdfjs-dist@2.4.456/cmaps/',
      cMapPacked: true
    }).promise
    fileName.value = file.name.replace(/\.pdf$/i, '')
    pdfDoc.value = pdf
    total.value = pdf.numPages
    await renderPage(1, 1, 0)
  } catch (error) {
    pdfDoc.value = null
    total.value = 0
    loadError.value = error instanceof Error && error.name === 'PasswordException'
      ? '请选择未加密的 PDF 文件'
      : '无法读取 PDF，请检查文件后重试'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.preview-control {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-right: 8px;
  white-space: nowrap;
}
.preview-control .el-input-number {
  width: 122px;
}
.upload-error {
  text-align: center;
  color: #ff8e9a;
  margin-bottom: 8px;
}
.canvas {
  box-shadow: 0 0 5px 1px #999;
  position: relative;
}
</style>
