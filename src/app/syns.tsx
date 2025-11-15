import { View, Text } from 'react-native'
import React, { useState } from 'react'
import { useSQLiteContext } from 'expo-sqlite'
import { transaction } from '@/types/transaction'
import { getAll } from '@/db'
import { Button, TextInput } from 'react-native-paper'

const SynPage = () => {
    const [url, setUrl] = useState("")
    const db = useSQLiteContext()
    const [isLoading, setIsLoading] = useState(false)
    const handleSysn = async () => {
        if (url === "") return
        setIsLoading(true)
        const urlData = (await fetch(`${url}`).then(res => res.json())) as transaction[]
        if (url.length > 0) {
            for (const data of urlData) {
                fetch(`${url}/${data.id}`, { method: "DELETE" })
            }
        }
        const local = await getAll(db, 0)
        for (const data of local) {
            await fetch(`${url}`, {
                method: "POST",
                headers: {
                    "content-type": "application/json"
                },
                body: JSON.stringify(data)
            })
        }
        setIsLoading(false)
    }
    return (
        <View className='flex flex-1'>
            <TextInput label={"API"} value={url} onChangeText={setUrl} />
            <Button disabled={isLoading} mode='contained' onPress={handleSysn}>Syn</Button>
        </View>
    )
}

export default SynPage