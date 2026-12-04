export default function (req, res, next) {
  if (req.url === '/remote-log' && req.method === 'POST') {
    let body = ''
    req.on('data', chunk => {
      body += chunk.toString()
    })
    req.on('end', () => {
      try {
        const data = JSON.parse(body)
        const timestamp = new Date().toLocaleString('th-TH')
        const clientIp = req.headers['x-forwarded-for'] || req.connection.remoteAddress
        
        // นี่คือส่วนที่จะไปโผล่ใน Docker logs (stdout)
        console.log(`[CLIENT-LOG][${timestamp}][IP:${clientIp}]`, data.message || data)
        
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ status: 'ok' }))
      } catch (e) {
        res.writeHead(400)
        res.end('Invalid JSON')
      }
    })
    return
  }
  next()
}
