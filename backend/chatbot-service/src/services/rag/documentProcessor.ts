import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { OpenAIEmbeddings } from '@langchain/openai';
import { PineconeStore } from '@langchain/pinecone';
import { Pinecone } from '@pinecone-database/pinecone';
import { DocumentMetadata, RAGDocument } from '../../types';
import { Document } from '@langchain/core/documents';


/**
 * RAG Document Processor
 * Handles document embedding and vector database operations
 */
export class RAGDocumentProcessor {
  private pinecone: Pinecone;
  private embeddings: OpenAIEmbeddings;
  private indexName: string;
  
  constructor() {
    this.pinecone = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY!,
    });
    
    this.embeddings = new OpenAIEmbeddings({
      openAIApiKey: process.env.OPENAI_API_KEY,
      modelName: 'text-embedding-3-large',
      dimensions: 1024, // Smaller dimension for faster queries
    });
    
    this.indexName = process.env.PINECONE_INDEX_NAME || 'careerpilot-knowledge';
  }
  
  /**
   * Process and embed documents for the knowledge base
   */
  async processAndStoreDocuments(documents: RAGDocument[]): Promise<void> {
    console.log(`📚 Starting to process ${documents.length} documents...`);
    
    const textSplitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
      separators: ['\n\n', '\n', '. ', ' ', ''],
    });
    
    // Split documents into chunks
    const chunks: Document[] = [];
    for (const doc of documents) {
      const splits = await textSplitter.createDocuments(
        [doc.content],
        [{
          ...doc.metadata,
          lastUpdated: doc.metadata.lastUpdated.toISOString(),
        }]
      );
      chunks.push(...splits);
    }
    
    console.log(`✂️ Split into ${chunks.length} chunks for embedding...`);
    
    try {
      // Get Pinecone index
      const index = this.pinecone.Index(this.indexName);
      
      // Store in Pinecone vector database
      await PineconeStore.fromDocuments(chunks, this.embeddings, {
        pineconeIndex: index,
        maxConcurrency: 5,
        namespace: 'default',
      });
      
      console.log('✅ Documents successfully embedded and stored in Pinecone!');
    } catch (error) {
      console.error('❌ Error storing documents:', error);
      throw error;
    }
  }
  
  /**
   * Retrieve relevant context for a user query using semantic search
   */
  async retrieveContext(
    query: string,
    filters: { 
      category?: string; 
      region?: string;
      tags?: string[];
    } = {},
    topK: number = 5
  ): Promise<string[]> {
    try {
      const index = this.pinecone.Index(this.indexName);
      
      const vectorStore = await PineconeStore.fromExistingIndex(
        this.embeddings,
        { 
          pineconeIndex: index,
          namespace: 'default',
        }
      );
      
      // Build filter object for Pinecone
      const filter: any = {};
      if (filters.category) {
        filter.category = filters.category;
      }
      if (filters.region) {
        filter.region = { $in: [filters.region, 'all'] };
      }
      if (filters.tags && filters.tags.length > 0) {
        filter.tags = { $in: filters.tags };
      }
      
      // Perform semantic search
      const results = await vectorStore.similaritySearch(
        query, 
        topK, 
        Object.keys(filter).length > 0 ? filter : undefined
      );
      
      console.log(`🔍 Retrieved ${results.length} relevant chunks for query: "${query.substring(0, 50)}..."`);
      
      return results.map(doc => doc.pageContent);
    } catch (error) {
      console.error('❌ Error retrieving context:', error);
      // Return empty array instead of failing - chatbot can still respond without RAG
      return [];
    }
  }
  
  /**
   * Check if Pinecone index exists and is ready
   */
  async checkIndexHealth(): Promise<boolean> {
    try {
      const indexes = await this.pinecone.listIndexes();
      const indexExists = indexes.indexes?.some(idx => idx.name === this.indexName);
      
      if (!indexExists) {
        console.warn(`⚠️ Pinecone index '${this.indexName}' not found`);
        return false;
      }
      
      const index = this.pinecone.Index(this.indexName);
      const stats = await index.describeIndexStats();
      
      console.log(`✅ Pinecone index health check passed`);
      console.log(`📊 Total vectors: ${stats.totalRecordCount}`);
      
      return true;
    } catch (error) {
      console.error('❌ Pinecone health check failed:', error);
      return false;
    }
  }
  
  /**
   * Delete all documents from the index (use with caution!)
   */
  async clearIndex(): Promise<void> {
    try {
      const index = this.pinecone.Index(this.indexName);
      await index.namespace('default').deleteAll();
      console.log('🗑️ Index cleared successfully');
    } catch (error) {
      console.error('❌ Error clearing index:', error);
      throw error;
    }
  }
}
