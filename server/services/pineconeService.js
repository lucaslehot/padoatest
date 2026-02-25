import { Pinecone } from '@pinecone-database/pinecone';
import openai from 'openai';

class PineconeService {
  constructor() {
    this.pinecone = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY,
    });
    this.indexName = process.env.PINECONE_INDEX_NAME;
    this.index = this.pinecone.Index(this.indexName);

    this.openai = new openai({
      apiKey: process.env.OPENAI_API_KEY,
    });
    this.embeddingModel = process.env.OPENAI_EMBEDDING_MODEL;
  }

  async query(query, minScore) {
    const embedding = await this.openai.embeddings.create({
      model: this.embeddingModel,
      input: query,
    });
    const vector = embedding.data[0].embedding;

    const response = await this.index.query({
      vector: vector,
      topK: 3,
      includeMetadata: true,
    });

    const filteredMatches = this.filterMatches(response.matches, minScore);

    return filteredMatches;
  }

  filterMatches(matches, minScore) {
    return matches.filter(match => match.score >= minScore);
  }

  async upsert(pathology, description) {
    // Create embedding for the query
    const embedding = await this.openai.embeddings.create({
      model: this.embeddingModel,
      input: pathology + ' : ' + description,
    });
    const vector = embedding.data[0].embedding;

    // Generate a unique ID (using timestamp + random)
    const id = `pathology-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Upsert to Pinecone with metadata
    await this.index.upsert({
      records: [
        {
          id: id,
          values: vector,
          metadata: {
            pathology: pathology,
            description: description,
          },
        }
      ]
    });

    return { id, pathology, description };
  }
}

export default new PineconeService();