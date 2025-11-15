import { View, Text, Pressable, Alert } from 'react-native'
import React from 'react'
import { transaction } from '@/types/transaction'
import { Button, Card } from 'react-native-paper'
import { useRouter } from 'expo-router'

type Props = {
    data: transaction,
    onDelete: (id: number) => void
}

const HomeItem = ({ data, onDelete }: Props) => {
    const router = useRouter()
    const handLongPress = () => {
        Alert.alert(
            "Xoa",
            "Muon xoa khong",
            [
                { text: "huy", style: "cancel" },
                { text: "xoa", style: "destructive", onPress: () => onDelete(data.id) }
            ]
        )
    }

    return (
        <Pressable onLongPress={handLongPress}>
            <View className='p-4 gap-4'>
                <Card>
                    <Card.Title title={data.title}></Card.Title>
                    <Card.Content>
                        <Text>{data.amount}</Text>
                        <Text>{new Date(data.createAt).toISOString()}</Text>
                        <Text>{data.type}</Text>
                    </Card.Content>
                    <Card.Actions>
                        <Button mode='contained' onPress={() => { router.push({ pathname: "/form", params: { id: data.id } }) }}>Edit</Button>
                        <Button mode='contained' onPress={() => onDelete(data.id)}>Delete</Button>
                    </Card.Actions>
                </Card>
            </View>
        </Pressable>
    )
}

export default HomeItem