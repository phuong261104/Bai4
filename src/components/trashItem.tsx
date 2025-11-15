import { View, Text } from 'react-native'
import React from 'react'
import { transaction } from '@/types/transaction'
import { Button, Card } from 'react-native-paper'
import { useRouter } from 'expo-router'

type Props = {
    data: transaction,
    onDelete: (id: number) => void
}

const TrashItem = ({ data, onDelete }: Props) => {
    const router = useRouter()

    return (
        <View className='p-4 gap-4'>
            <Card>
                <Card.Title title={data.title}></Card.Title>
                <Card.Content>
                    <Text>{data.amount}</Text>
                    <Text>{new Date(data.createAt).toISOString()}</Text>
                    <Text>{data.type}</Text>
                </Card.Content>
                <Card.Actions>
                    <Button mode='contained' onPress={() => onDelete(data.id)}>Delete</Button>
                </Card.Actions>
            </Card>
        </View>
    )
}

export default TrashItem