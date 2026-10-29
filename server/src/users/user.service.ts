import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { user, type User, type NewUser, SafeUser } from '../db/schema.ts';
import { eq, ne, and, ilike } from 'drizzle-orm';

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
  ) { }

  async findAll(): Promise<SafeUser[]> {
    return await this.db.select({ id: user.id, username: user.username, about: user.about, createdAt: user.createdAt }).from(user);
  }

  async findAllExcept(userId: number, searchUsername: string): Promise<SafeUser[]> {
    const conditions = [ne(user.id, userId)];

    if (searchUsername !== "") {
      conditions.push(ilike(user.username, `%${searchUsername}%`));
    }

    return await this.db
      .select({
        id: user.id,
        username: user.username,
        about: user.about,
        createdAt: user.createdAt,
      })
      .from(user)
      .where(and(...conditions));
  }

  async findUser(userId: number): Promise<SafeUser | null> {
    return (await this.db.select({ id: user.id, username: user.username, about: user.about, createdAt: user.createdAt }).from(user).where(eq(user.id, userId)).limit(1))[0] ?? null;
  }

  async findUserByName(username: string): Promise<SafeUser | null> {
    const [userRes] = await this.db.select({ id: user.id, username: user.username, about: user.about, createdAt: user.createdAt }).from(user).where(eq(user.username, username)).limit(1);
    return userRes ?? null;
  }

  async findUserReturnAll(userId: number): Promise<User | null> {
    return (await this.db.select().from(user).where(eq(user.id, userId)).limit(1))[0] ?? null;
  }

  async findUserByNameReturnAll(username: string): Promise<User | null> {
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
