import { transaction } from "@/types/transaction"
import { SQLiteDatabase } from "expo-sqlite"

export const initTable = async (db: SQLiteDatabase) => {
    await db.execAsync(
        `create table if not exists  transactions (
        id integer primary key autoincrement,
        title text not null,
        amount integer not null,
        createAt datetime default current_timestamp,
        type text not null,
        isDeleted integer default 0)`
    )
}

export const save = async (db: SQLiteDatabase, data: transaction) => {
    await db.runAsync(
        `insert into transactions (title, amount, type) values (?,?,?)`,
        [data.title, data.amount, data.type]
    )
}

export const getAll = async (db: SQLiteDatabase, isDeleted: number) => {
    return await db.getAllAsync<transaction>(
        `select * from transactions where isDeleted = ?`,
        [isDeleted]
    )
}

export const getId = async (db: SQLiteDatabase, id: number) => {
    return await db.getFirstAsync<transaction>(
        `select * from transactions where id = ?`,
        [id]
    )
};


export const update = async (db: SQLiteDatabase, data: transaction) => {
    await db.runAsync(
        `update transactions set title = ?, amount =? , type=? where id = ?`,
        [data.title, data.amount, data.type, data.id]
    )
}

export const remove = async (db: SQLiteDatabase, id: number) => {
    await db.runAsync(
        `update transactions set isDeleted = 1 where id = ?`,
        [id]
    )
}


export const restore = async (db: SQLiteDatabase, id: number) => {
    await db.runAsync(
        `update transactions set isDeleted = 0 where id = ?`,
        [id]
    )
}
