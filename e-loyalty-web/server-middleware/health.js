export default function (req, res, next) {
    if (req.url === '/health') {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({
            status: 'healthy',
            service: 'E-Loyalty web',
            timestamp: new Date().toISOString(),
            uptime: process.uptime()
        }))
        return
    }
    next()
} 