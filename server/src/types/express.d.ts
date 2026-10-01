import { type Request } from "express";

declare global {
  namespace Express {
    export interface User {
      username: string,
      userId: number
    }
  }
}