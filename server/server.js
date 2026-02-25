import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import pineconeService from './services/pineconeService.js'

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors())
app.use(express.json())

// Routes
app.get('/api/hello', (req, res) => {

  res.json({
    message: 'Hello from Node.js backend!',
    timestamp: new Date().toISOString()
  })
})

app.post('/api/query', async (req, res) => {
  const { query, minScore } = req.body

  try {
    const results = await pineconeService.query(query, minScore)
    res.json({
      success: true,
      message: 'Query successful',
      data: results
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

app.post('/api/upsert', async (req, res) => {
  const { pathology, description } = req.body

  if (!pathology || !description) {
    return res.status(400).json({
      error: 'query, pathology, and description are required'
    })
  }

  try {
    const result = await pineconeService.upsert(pathology, description)
    res.json({
      success: true,
      message: 'Pathology added successfully',
      data: result
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Node.js API',
    timestamp: new Date().toISOString()
  })
})

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Node.js server running on port ${PORT}`)
  console.log(`📡 API endpoints available at /api`)
})
