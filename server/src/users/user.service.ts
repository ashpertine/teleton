import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { user, type User, type NewUser } from '../db/schema.ts';
import { eq, ne, Update } from 'drizzle-orm';

type UpdateUser = {
  password?: string,
  username?: string,
  about?: string
}

@Injectable()
export class UserService {
  constructor(
    @InjectDrizzle()
    private readonly db: NodePgDatabase
  ) {}

  findAll() {
    return this.db.select().from(user);
  }

  findAllExcept(userId: number) {
    return this.db.select().from(user).where(ne(user.id, userId));
  }

  async findUser(userId: number) {
    return (await this.db.select().from(user).where(eq(user.id, userId)).limit(1))[0] ?? null;
  }

  async findUserByName(username: string) {
    const [userRes] = await this.db.select().from(user).where(eq(user.username, username)).limit(1);
    return userRes ?? null;
  } 

  async insertUser(newUser: NewUser) {
    return (await this.db.insert(user).values(newUser).returning().onConflictDoNothing())[0] ?? null;
  }

  updateUser(userId: number, updateUser: UpdateUser) {
    return this.db.update(user).set(updateUser).where(eq(user.id, userId));
  }

  deleteUser(userId: number) {
    return this.db.delete(user).where(eq(user.id, userId));
  }
}