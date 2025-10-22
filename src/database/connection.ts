import mysql from 'mysql2/promise'

export class Database {
  private connection: mysql.Connection | null = null
  private config = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'ecommerce_marketplace',
    port: parseInt(process.env.DB_PORT || '3306'),
    charset: 'utf8mb4',
    timezone: '+00:00'
  }

  async connect(): Promise<void> {
    try {
      this.connection = await mysql.createConnection(this.config)
      console.log('Database connected successfully')
    } catch (error) {
      console.error('Database connection failed:', error)
      throw error
    }
  }

  async disconnect(): Promise<void> {
    if (this.connection) {
      await this.connection.end()
      this.connection = null
      console.log('Database disconnected')
    }
  }

  async query(sql: string, params?: any[]): Promise<any[]> {
    if (!this.connection) {
      await this.connect()
    }

    try {
      const [rows] = await this.connection!.execute(sql, params)
      return rows as any[]
    } catch (error) {
      console.error('Database query error:', error)
      throw error
    }
  }

  async transaction<T>(callback: (db: Database) => Promise<T>): Promise<T> {
    if (!this.connection) {
      await this.connect()
    }

    await this.connection!.beginTransaction()
    
    try {
      const result = await callback(this)
      await this.connection!.commit()
      return result
    } catch (error) {
      await this.connection!.rollback()
      throw error
    }
  }

  // Helper method to create database and tables if they don't exist
  async initializeDatabase(): Promise<void> {
    try {
      // Create database if it doesn't exist
      const createDbConnection = await mysql.createConnection({
        host: this.config.host,
        user: this.config.user,
        password: this.config.password,
        port: this.config.port
      })

      await createDbConnection.execute(`CREATE DATABASE IF NOT EXISTS ${this.config.database}`)
      await createDbConnection.end()

      // Connect to the database
      await this.connect()

      console.log('Database initialized successfully')
    } catch (error) {
      console.error('Database initialization failed:', error)
      throw error
    }
  }
}