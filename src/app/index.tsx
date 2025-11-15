import HomeItem from "@/components/homeItem";
import { getAll, remove } from "@/db";
import { transaction } from "@/types/transaction";
import { Link, useFocusEffect, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import React, { useCallback, useMemo, useState } from "react";
import { FlatList, RefreshControl, Text, View } from "react-native";
import { SegmentedButtons, TextInput } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Page() {
  const db = useSQLiteContext()
  const router = useRouter()
  const [data, setData] = useState<transaction[]>([])
  const handleFetch = async () => {
    await getAll(db, 0).then(res => setData(res))
  }
  const [refresh, setRefresh] = useState(false)
  const handleRefresh = async () => {
    setRefresh(true)
    handleFetch()
    setRefresh(false)
  }
  const [titleSearch, setTitleSearch] = useState("")
  const [typeSearch, setTypeSearch] = useState("all")
  const handleDelete = async (id: number) => {
    await remove(db, id).then(() => handleFetch())
  }
  useFocusEffect(
    useCallback(() => {
      handleFetch()
    }, [db])
  )
  const filterList = useMemo(() => {
    return data.filter(item => item.title.toLowerCase().includes(titleSearch.toLowerCase()))
      .filter(item => typeSearch == "all" ? true : item.type === typeSearch)
  }, [db, titleSearch, typeSearch, data])
  return (
    <View className="flex flex-1">
      <View className="gap-4">
        <Text>Searching</Text>
        <TextInput value={titleSearch} onChangeText={setTitleSearch} />
        <SegmentedButtons value={typeSearch} onValueChange={setTypeSearch} buttons={[
          { value: "all", label: "all" },
          { value: "income", label: "income" },
          { value: "expense", label: "expense" }
        ]} />
      </View>
      <FlatList data={filterList} keyExtractor={item => item.id.toString()} renderItem={({ item }) => (<HomeItem data={item} onDelete={handleDelete} />)} refreshControl={<RefreshControl refreshing={refresh} onRefresh={handleRefresh} />} />
    </View>
  );
}

