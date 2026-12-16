const sections = [
    { id: '', name: '工具总览', icon: 'layout-grid' },
    { id: 'favorites', name: '我的收藏', icon: 'star' },
    { id: 'recent', name: '最近使用', icon: 'history' }
]

const categories = [
    { name: '全部工具', icon: 'category' },
    { name: '开发工具', icon: 'code' },
    { name: '文本处理', icon: 'typography' },
    { name: '图片处理', icon: 'photo' },
    { name: '文档工具', icon: 'file-text' },
    { name: '趣味益智', icon: 'device-gamepad-2' }
]

const tools = [
    {
        name: 'UUID 生成器', category: '开发工具', path: 'uuid/', icon: 'fingerprint', color: '#43defd',
        description: '生成 UUID v4 和雪花 ID', keywords: 'guid snowflake 随机 唯一标识符'
    },
    {
        name: '时间戳转换', category: '开发工具', path: 'timestamp/', icon: 'clock', color: '#62d1ff',
        description: '日期时间与秒、毫秒时间戳相互转换', keywords: 'timestamp unix epoch 日期 时间 时区 UTC 北京时间'
    },
    {
        name: 'HTML 文本比对', category: '文本处理', path: 'HtmlDiff/', icon: 'file-diff', color: '#b194ff',
        description: '对比两段 HTML，高亮显示差异', keywords: 'diff 文本比较 对照'
    },
    {
        name: '图片压缩', category: '图片处理', path: 'ImageCompression/', icon: 'photo', color: '#41e7b9',
        description: '调整图片大小和分辨率', keywords: 'jpg jpeg png webp 图片缩小 尺寸'
    },
    {
        name: 'PDF 转图片', category: '文档工具', path: 'pdf2img/dist/', icon: 'file-type-pdf', color: '#ff808b',
        description: '将 PDF 按页导出为高清图片', keywords: 'png 批量转换'
    },
    {
        name: '编解码', category: ['开发工具', '图片处理'], path: 'encode/', icon: 'code', color: '#6aa8ff',
        description: 'Base64、URL、Hex 文本编解码，支持图片 Base64', keywords: 'decode 十六进制 图片转Base64 Base64转图片 Data URL'
    },
    {
        name: '字符串转换', category: '文本处理', path: 'StringConversion/', icon: 'letter-case', color: '#ffbb62',
        description: '转换大小写、驼峰和下划线命名', keywords: '人民币 金额 数字 横线'
    },
    {
        name: '图片翻转', category: '图片处理', path: 'ImageFlipping/', icon: 'flip-horizontal', color: '#42d7f4',
        description: '水平或垂直镜像翻转图片', keywords: '左右 上下 图片反转'
    },
    {
        name: '图片转 PDF', category: '文档工具', path: 'img2pdf/dist/', icon: 'photo-up', color: '#ee8bcc',
        description: '将多张图片合并为 PDF 文档', keywords: 'jpg jpeg png 转换'
    },
    {
        name: '加解密', category: '开发工具', path: 'crypto/', icon: 'shield-lock', color: '#47e7c4',
        description: '计算哈希摘要，进行 AES 加解密', keywords: '加密 解密 MD5 SHA1 SHA256 SHA3 HMAC hash'
    },
    {
        name: 'JSON 数据模拟', category: '开发工具', path: 'jsonValueMock/', icon: 'braces', color: '#b194ff',
        description: '保留 JSON 结构，随机替换数据', keywords: 'mock 测试数据'
    },
    {
        name: 'IP 转换', category: '开发工具', path: 'ip/', icon: 'world', color: '#70aaff',
        description: '查询和转换 IPv4、IPv6 地址', keywords: '公网 二进制 十进制 CIDR'
    },
    {
        name: 'PDF 预览', category: '文档工具', path: 'PdfPreview/web/viewer.html?file=', icon: 'file-search', color: '#ffaa6d',
        description: '在线阅读和搜索 PDF 文档'
    },
    {
        name: '一笔画寻路', category: '趣味益智', path: 'Unicursal/', icon: 'route-2', color: '#62d1ff',
        description: '设置起点和障碍，求解一笔画路径', keywords: '解谜 游戏'
    },
    {
        name: '数独', category: '趣味益智', path: 'sudoku/', icon: 'grid-3x3', color: '#ffad65',
        description: '逐步演示九宫格数独解法', keywords: '解谜 游戏'
    },
    {
        name: '文本转语音', category: '文本处理', path: 'tts/', icon: 'microphone', color: '#ff8cad',
        description: '浏览在线语音合成服务', keywords: '朗读 网站推荐'
    },
    {
        name: 'Office 预览', category: '文档工具', path: 'OfficePreview/', icon: 'file-type-doc', color: '#71aaff',
        description: '通过公网链接在线预览文档', keywords: 'Word Excel PowerPoint PPT 网站推荐'
    },
    {
        name: '华为云题目', category: '文本处理', path: 'huaweiExam/', icon: 'clipboard-list', color: '#b194ff',
        description: '提取华为云认证题目和选项', keywords: '考试'
    }
]

function searchTools(source, query) {
    const words = query.toLowerCase().trim().split(/\s+/)
    const term = words.join('')
    if (!term) return source
    const matches = []
    const related = []
    for (const tool of source) {
        const text = [tool.name, tool.path, tool.description, tool.keywords]
            .join('').toLowerCase().replace(/\s/g, '')
        if (text.includes(term)) matches.push(tool)
        else if (words.length > 1 && words.every(word => text.includes(word))) related.push(tool)
    }
    return matches.length ? matches : related
}

function readPaths(key) {
    try {
        const paths = JSON.parse(localStorage.getItem(key))
        if (Array.isArray(paths)) {
            return [...new Set(paths)].filter(path => tools.some(tool => tool.path === path))
        }
    } catch {
        // Storage may be unavailable in private browsing.
    }
    return []
}

function savePaths(key, paths) {
    try {
        localStorage.setItem(key, JSON.stringify(paths))
    } catch {
        // The current tab can still use the in-memory list.
    }
}

const app = Vue.createApp({
    data() {
        return {
            sections, categories, tools,
            page: sections[0],
            currentTool: null,
            catalogScroll: 0,
            frameSrc: '',
            query: '',
            category: categories[0].name,
            shortcut: navigator.platform.includes('Mac') ? '⌘ K' : 'Ctrl K',
            favorites: readPaths('devbox.favorites'),
            recent: readPaths('devbox.recent'),
            listView: false,
            menuOpen: false,
            dialogType: '',
            dialogTitles: { feedback: '建议和反馈', support: '赞赏', picker: '切换工具' },
            pickerQuery: '',
            email: 'chenyongli0520@qq.com',
            copyStatus: ''
        }
    },
    computed: {
        sectionTools() {
            if (this.page.id === 'favorites') {
                return this.tools.filter(tool => this.favorites.includes(tool.path))
            }
            if (this.page.id === 'recent') {
                return this.recent.map(path => this.tools.find(tool => tool.path === path))
            }
            return this.tools
        },
        results() {
            const source = this.category === categories[0].name
                ? this.sectionTools
                : this.sectionTools.filter(tool => [tool.category].flat().includes(this.category))
            return searchTools(source, this.query)
        },
        choices() {
            return searchTools(this.tools, this.pickerQuery)
        }
    },
    mounted() {
        this.route()
        window.addEventListener('hashchange', this.route)
        window.addEventListener('keydown', this.handleShortcut)
        window.addEventListener('storage', this.syncStorage)
    },
    methods: {
        route() {
            const hash = location.hash.slice(1)
            const pathname = hash.split(/[?#]/, 1)[0]
            const route = pathname.replace(/^\.?\//, '').replace(/\/(?:index\.html)?$/, '')
            const tool = this.tools.find(tool => tool.path.split('?')[0].replace(/\/$/, '') === route)
            if (tool && !this.currentTool) this.catalogScroll = window.scrollY
            this.currentTool = tool
            this.menuOpen = false
            if (this.$refs.dialog.open) this.$refs.dialog.close()
            if (this.currentTool) {
                const { name, path } = this.currentTool
                const suffix = hash.slice(pathname.length)
                this.frameSrc = (suffix.startsWith('?') ? path.split('?')[0] : path) + suffix
                this.recent = [path, ...this.recent.filter(entry => entry !== path)]
                savePaths('devbox.recent', this.recent)
                document.title = `${name} · DevBox`
            } else {
                const section = this.sections.find(item => item.id === hash) || this.sections[0]
                if (section !== this.page) this.resetFilters()
                this.page = section
                document.title = section.id ? `${section.name} · DevBox` : 'DevBox · 开发者工具箱'
                if (this.catalogScroll) this.$nextTick(() => window.scrollTo(0, this.catalogScroll))
            }
        },
        syncStorage(event) {
            if (!event.key || event.key === 'devbox.favorites') this.favorites = readPaths('devbox.favorites')
            if (!event.key || event.key === 'devbox.recent') this.recent = readPaths('devbox.recent')
        },
        resetFilters() {
            this.catalogScroll = 0
            this.query = ''
            this.category = categories[0].name
            this.menuOpen = false
        },
        async toggleMenu() {
            this.menuOpen = !this.menuOpen
            if (!this.menuOpen) return
            await this.$nextTick()
            this.$refs.navigation.querySelector('a').focus()
        },
        closeMenu() {
            if (!this.menuOpen) return
            this.menuOpen = false
            this.$refs.menuToggle.focus()
        },
        clearSearch() {
            this.query = ''
            this.$refs.search.focus()
        },
        onToolLoad(event) {
            const toolWindow = event.target.contentDocument?.defaultView
            if (!toolWindow) return
            toolWindow.addEventListener('keydown', this.handleShortcut)
            toolWindow.addEventListener('pointerdown', () => { this.menuOpen = false })
        },
        handleShortcut(event) {
            if (event.defaultPrevented || event.altKey || event.shiftKey) return
            if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return
            event.preventDefault()
            if (this.$refs.dialog.open) return
            this.menuOpen = false
            if (this.currentTool) this.openDialog('picker')
            else this.$refs.search.select()
        },
        openFirst(event, matches) {
            if (event.isComposing || !matches.length) return
            if (this.$refs.dialog.open) this.$refs.dialog.close()
            location.hash = matches[0].path
        },
        toggleFavorite(path) {
            this.favorites = this.favorites.includes(path)
                ? this.favorites.filter(entry => entry !== path)
                : [...this.favorites, path]
            savePaths('devbox.favorites', this.favorites)
        },
        clearRecent() {
            this.recent = []
            savePaths('devbox.recent', this.recent)
            this.resetFilters()
        },
        async openDialog(type) {
            this.menuOpen = false
            this.pickerQuery = ''
            this.copyStatus = ''
            this.dialogType = type
            await this.$nextTick()
            this.$refs.dialog.showModal()
            this.$refs.picker?.focus()
        },
        async copyEmail() {
            try {
                await navigator.clipboard.writeText(this.email)
            } catch {
                const selection = window.getSelection()
                selection.selectAllChildren(this.$refs.email)
                if (!document.execCommand('copy')) {
                    this.copyStatus = '请手动复制选中的邮箱地址'
                    return
                }
                selection.removeAllRanges()
            }
            this.copyStatus = '已复制邮箱地址'
        }
    }
})

app.component('favorite-button', {
    props: { tool: Object, saved: Boolean },
    emits: ['toggle'],
    template: `
        <button class="favorite icon-button" :aria-pressed="saved" :aria-label="'收藏' + tool.name"
                :title="saved ? '取消收藏' : '添加收藏'" @click="$emit('toggle')">
            <i class="ti ti-star" aria-hidden="true"></i>
        </button>`
})
app.mount('#app')
