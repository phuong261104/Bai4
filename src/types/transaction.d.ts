export type transaction = {
    id: number
    title: string
    amount: number
    createAt: Date
    type: "expense" | "income"
    isDeleted: boolean
}