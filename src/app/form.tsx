import { View, Text } from 'react-native'
import React, { useCallback, useRef, useState } from 'react'
import { transaction } from '@/types/transaction'
import { useSQLiteContext } from 'expo-sqlite'
import { useFocusEffect, useLocalSearchParams, useNavigation, useRouter } from 'expo-router'
import { Button, RadioButton, TextInput } from 'react-native-paper'
import { getId, save, update } from '@/db'

const FormPage = () => {
    const { id } = useLocalSearchParams<{ id?: string }>()
    const [form, setForm] = useState<transaction>({} as transaction)
    const db = useSQLiteContext()
    const router = useRouter()
    const handleOnSave = async () => {
        if (id) {
            await update(db, form)
        } else {
            await save(db, form)
        }
        setForm({} as transaction)
        titleRef.current?.clear()
        amountRef.current?.clear()
        router.navigate("/")
    }
    const navigation = useNavigation()
    const titleRef = useRef(null)
    const amountRef = useRef(null)
    useFocusEffect(
        useCallback(() => {
            if (id) getId(db, Number(id)).then(res => setForm(res))
            return () => {
                (navigation as any).setParams({ id: undefined })
            }
        }, [id])
    )

    return (
        <View className='flex flex-1 justify-center items-center'>
            <View className='w-full p-4 gap-4'>
                <Text className='text-lg'> New Transaction</Text>
                <TextInput ref={titleRef} label={"title"} value={form.title ?? ""} onChangeText={v => setForm({ ...form, title: v })} />
                <TextInput ref={amountRef} keyboardType='number-pad' label={"amount"} value={form.amount ? form.amount.toString() : ""} onChangeText={v => setForm({ ...form, amount: Number(v) })} />
                <RadioButton.Group value={form.type} onValueChange={v => setForm({ ...form, type: v as "expense" | "income" })} >
                    <Text>Type</Text>
                    <RadioButton.Item value='expense' label='expense' />
                    <RadioButton.Item value='income' label='income' />
                </RadioButton.Group>
                <Button mode='contained' onPress={handleOnSave}>Save</Button>
            </View>
        </View>
    )
}

export default FormPage