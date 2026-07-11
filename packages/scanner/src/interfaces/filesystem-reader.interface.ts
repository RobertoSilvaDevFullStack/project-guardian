export interface DirectoryEntry {
  name: string;
  path: string;
  isDirectory: boolean;
}

export interface FilesystemReader {
  exists(path: string): Promise<boolean>;
  readFile(path: string): Promise<string>;
  readDirectory(path: string): Promise<DirectoryEntry[]>;
}
