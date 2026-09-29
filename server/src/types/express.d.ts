import { type Request } from "express";
import { type User as AppUser } from "../db/schema.ts";

declare global {
  namespace Express {
    export interface User extends AppUser {}
  }
}