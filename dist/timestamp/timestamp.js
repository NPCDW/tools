function dateTimeParts(milliseconds, timeZone) {
    const date = new Date(milliseconds)
    if (timeZone === 'local') {
        return [
            date.getFullYear(), date.getMonth() + 1, date.getDate(),
            date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds()
        ]
    }
    if (timeZone === 'beijing') date.setUTCHours(date.getUTCHours() + 8)
    return [
        date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(),
        date.getUTCHours(), date.getUTCMinutes(), date.getUTCSeconds(), date.getUTCMilliseconds()
    ]
}

function formatDateTime(milliseconds, timeZone) {
    const parts = dateTimeParts(milliseconds, timeZone)
    if (!Number.isFinite(parts[0]) || parts[0] < 1 || parts[0] > 9999) {
        throw new Error('日期超出支持范围（0001–9999 年）')
    }
    const [year, month, day, hour, minute, second, millisecond] = parts.map(value => String(value).padStart(2, '0'))
    return `${year.padStart(4, '0')}-${month}-${day} ${hour}:${minute}:${second}.${millisecond.padStart(3, '0')}`
}

function parseTimestamp(value, unit) {
    const text = value.trim()
    const pattern = unit === 's' ? /^[+-]?\d+(?:\.\d{1,3})?$/ : /^[+-]?\d+$/
    if (!pattern.test(text)) {
        throw new Error(unit === 's' ? '请输入秒级时间戳，最多支持 3 位小数' : '请输入整数形式的毫秒级时间戳')
    }
    const milliseconds = unit === 's' ? Math.round(Number(text) * 1000) : Number(text)
    if (!Number.isSafeInteger(milliseconds)) throw new Error('时间戳超出支持范围')
    return milliseconds
}

function parseDateTime(value, timeZone) {
    const match = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?)?$/.exec(value.trim())
    if (!match) throw new Error('请输入 YYYY-MM-DD HH:mm:ss 格式的日期时间，可带 1–3 位毫秒')
    const parts = [
        Number(match[1]), Number(match[2]), Number(match[3]),
        Number(match[4] || 0), Number(match[5] || 0), Number(match[6] || 0),
        Number((match[7] || '').padEnd(3, '0'))
    ]
    const [year, month, day, hour, minute, second, millisecond] = parts
    if (year < 1) throw new Error('日期超出支持范围（0001–9999 年）')
    const date = new Date(0)
    if (timeZone === 'local') {
        date.setFullYear(year, month - 1, day)
        date.setHours(hour, minute, second, millisecond)
    } else {
        date.setUTCFullYear(year, month - 1, day)
        date.setUTCHours(hour, minute, second, millisecond)
        if (timeZone === 'beijing') date.setUTCHours(date.getUTCHours() - 8)
    }
    const milliseconds = date.getTime()
    // Date setters normalize invalid dates and times. Reject those changes, including DST gaps.
    const actualParts = dateTimeParts(milliseconds, timeZone)
    if (!parts.every((part, index) => part === actualParts[index])) {
        throw new Error('日期时间无效，请检查年月日、时分秒及所选时区')
    }
    return milliseconds
}

const app = Vue.createApp({
    data() {
        const now = Date.now()
        return {
            timeZone: 'local',
            localTimeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            timestampUnit: 's',
            timestampInput: String(Math.floor(now / 1000)),
            dateInput: formatDateTime(now, 'local')
        }
    },
    computed: {
        timeZoneLabel() {
            if (this.timeZone === 'utc') return 'UTC'
            if (this.timeZone === 'beijing') return '北京时间（UTC+08:00）'
            return `本地时间（${this.localTimeZone}）`
        },
        timestampConversion() {
            if (!this.timestampInput.trim()) return { value: '', error: '' }
            try {
                const milliseconds = parseTimestamp(this.timestampInput, this.timestampUnit)
                return { value: formatDateTime(milliseconds, this.timeZone), error: '' }
            } catch (error) {
                return { value: '', error: error.message }
            }
        },
        dateConversion() {
            if (!this.dateInput.trim()) return { seconds: '', milliseconds: '', error: '' }
            try {
                const milliseconds = parseDateTime(this.dateInput, this.timeZone)
                return { seconds: String(Math.floor(milliseconds / 1000)), milliseconds: String(milliseconds), error: '' }
            } catch (error) {
                return { seconds: '', milliseconds: '', error: error.message }
            }
        }
    },
    methods: {
        useCurrentTimestamp() {
            const now = Date.now()
            this.timestampInput = String(this.timestampUnit === 's' ? Math.floor(now / 1000) : now)
        },
        useCurrentDate() {
            this.dateInput = formatDateTime(Date.now(), this.timeZone)
        },
        async copyText(text, ref) {
            try {
                await navigator.clipboard.writeText(text)
            } catch {
                const input = this.$refs[ref].$el.querySelector('input')
                input.focus()
                input.select()
                if (!document.execCommand('copy')) {
                    this.$message.warning('请手动复制已选中的结果')
                    return
                }
            }
            this.$message.success('复制成功')
        }
    }
})
app.use(ElementPlus)
app.mount('#el')
