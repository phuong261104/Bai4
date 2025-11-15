import HomeItem from "@/components/homeItem";
import TrashItem from "@/components/trashItem";
import { getAll, remove, restore } from "@/db";
import { transaction } from "@/types/transaction";
import { Link, useFocusEffect, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import React, { useCallback, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const TrashPage = () => {
    const db = useSQLiteContext()
    const router = useRouter()
    const [data, setData] = useState<transaction[]>([])
    const handleFetch = async () => {
        await getAll(db, 1).then(res => setData(res))
    }
    const handleDelete = async (id: number) => {
        await restore(db, id).then(() => handleFetch())
    }
    useFocusEffect(
        useCallback(() => {
            handleFetch()
        }, [db])
    )
    return (
        <View className="flex flex-1">
            <FlatList data={data} keyExtractor={item => item.id.toString()} renderItem={({ item }) => (<TrashItem data={item} onDelete={handleDelete} />)} />
        </View>
    );
}

export default TrashPage