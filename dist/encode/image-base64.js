function readImageFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result.slice(reader.result.indexOf(',') + 1))
        reader.onerror = () => reject(reader.error)
        reader.readAsDataURL(file)
    })
}

// Raw Base64 has no MIME type. Check the file signature before asking the browser to decode it.
function imageFormat(base64) {
    const header = atob(base64.slice(0, 64))
    if (header.startsWith('\x89PNG\r\n\x1a\n')) return 'png'
    if (header.startsWith('\xff\xd8\xff')) return 'jpeg'
    if (/^GIF8[79]a/.test(header)) return 'gif'
    if (header.startsWith('RIFF') && header.slice(8, 12) === 'WEBP') return 'webp'
    if (header.startsWith('BM')) return 'bmp'
    if (header.startsWith('\x00\x00\x01\x00')) return 'x-icon'
    if (/ftyp(?:avif|avis|mif1)/.test(header.slice(4, 12))) return 'avif'
    if (/^(?:\xef\xbb\xbf)?\s*</.test(header)) return 'svg+xml'
    throw new Error('Unknown image format')
}

const ImageBase64 = {
    template: '#image-base64',
    data() {
        return {
            text: '',
            preview: null,
            error: '',
            busy: false,
            revision: 0
        }
    },
    methods: {
        resetPreview() {
            this.revision++
            this.preview = null
            this.error = ''
            this.busy = false
        },
        clear() {
            this.resetPreview()
            this.text = ''
        },
        selectImage(event) {
            const file = event.target.files[0]
            event.target.value = ''
            this.encodeImage(file)
        },
        dropImage(event) {
            this.encodeImage(event.dataTransfer.files[0])
        },
        encodeImage(file) {
            if (!file) return
            this.clear()
            this.loadImage(file)
        },
        decodeImage() {
            this.resetPreview()
            this.loadImage()
        },
        async loadImage(file) {
            const revision = this.revision
            this.busy = true
            try {
                const input = file ? await readImageFile(file) : this.text.trim()
                if (revision !== this.revision) return
                const prefix = /^data:image\/[\w.+-]+(?:;[^,]*)?;base64,/i.exec(input)
                const base64 = input.slice(prefix ? prefix[0].length : 0).replace(/\s/g, '')
                if (!base64 || /[^A-Za-z0-9+/=]/.test(base64)) throw new Error('Invalid Base64')

                const format = imageFormat(base64)
                const type = 'image/' + format
                const url = `data:${type};base64,${base64}`
                const image = new Image()
                image.src = url
                await image.decode()
                if (revision !== this.revision) return

                const extensions = { jpeg: 'jpg', 'svg+xml': 'svg', 'x-icon': 'ico' }
                this.preview = {
                    url, type,
                    name: file ? file.name : 'image.' + (extensions[format] || format),
                    dimensions: `${image.naturalWidth} × ${image.naturalHeight}`
                }
                this.text = file || prefix ? url : base64
            } catch {
                if (revision !== this.revision) return
                this.error = file ? '文件损坏或图片格式不受支持' : '无法解码，请检查 Base64 内容和图片格式'
            } finally {
                if (revision === this.revision) this.busy = false
            }
        },
        togglePrefix(include) {
            const url = this.preview.url
            this.text = include ? url : url.slice(url.indexOf(',') + 1)
        },
        async copy() {
            try {
                await navigator.clipboard.writeText(this.text)
                ElementPlus.ElMessage.success('已复制')
            } catch {
                this.$refs.input.select()
                ElementPlus.ElMessage.info('请手动复制选中的内容')
            }
        }
    }
}
