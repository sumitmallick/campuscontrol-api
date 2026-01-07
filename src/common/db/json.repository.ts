import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import {randomUUID} from 'node:crypto';

export class JsonRepository<T extends { id: string }> {
  private items: T[] = [];
  constructor(private readonly fileName: string) {}

  private get filePath(): string {
    return path.join(process.cwd(), 'data', this.fileName);
  }

  private get dataDir(): string {
    return path.join(process.cwd(), 'data');
  }

  private async ensureDataDir(): Promise<void> {
    try {
      await fs.access(this.dataDir);
    } catch {
      await fs.mkdir(this.dataDir, { recursive: true });
    }
  }
  
  async init(){
    await this.ensureDataDir();
    try {
      const data = await fs.readFile(this.filePath, 'utf8');
      this.items = JSON.parse(data);
    } catch {
      this.items = [];
      await this.save();
    }
  }

  private async save(){
    await this.ensureDataDir();
    await fs.writeFile(this.filePath, JSON.stringify(this.items, null, 2), 'utf8');
  }

  async findAll(): Promise<T[]> {
    return this.items;
  }

  async findById(id: string): Promise<T | undefined> {
    return this.items.find((item) => item.id === id);
  }

  async insert(data: Omit<T, 'id'>): Promise<T> {
    const item = { ...(data as any), id: randomUUID() } as T;
    this.items.push(item);
    await this.save();
    return item;
  }

  async update(id: string, partial: Partial<T>): Promise<T | undefined> {
    const idx = this.items.findIndex((item) => item.id === id);
    if (idx === -1) {
      return undefined;
    }
    this.items[idx] = { ...this.items[idx], ...partial };
    await this.save();
    return this.items[idx];
  }
}

