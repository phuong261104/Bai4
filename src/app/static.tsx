import { View, Text, FlatList, RefreshControl, ScrollView } from 'react-native'
import React, { useCallback, useMemo, useState } from 'react'
import { transaction } from '@/types/transaction'
import { useSQLiteContext } from 'expo-sqlite'
import { useFocusEffect } from 'expo-router'
import { getAll } from '@/db'
import { Card } from 'react-native-paper'

type MonthlyStats = {
  month: string
  year: number
  monthNumber: number
  income: number
  expense: number
  balance: number
}

export default function StaticScreen() {
  const db = useSQLiteContext()
  const [data, setData] = useState<transaction[]>([])
  const [refresh, setRefresh] = useState(false)

  const handleFetch = async () => {
    await getAll(db, 0).then(res => setData(res))
  }

  const handleRefresh = async () => {
    setRefresh(true)
    await handleFetch()
    setRefresh(false)
  }

  useFocusEffect(
    useCallback(() => {
      handleFetch()
    }, [db])
  )

  // 按月份分组并计算统计
  const monthlyStats = useMemo(() => {
    const statsMap = new Map<string, MonthlyStats>()

    data.forEach(item => {
      const date = new Date(item.createAt)
      const year = date.getFullYear()
      const month = date.getMonth() + 1
      const monthKey = `${year}-${month.toString().padStart(2, '0')}`
      const monthName = date.toLocaleString('vi-VN', { month: 'long', year: 'numeric' })

      if (!statsMap.has(monthKey)) {
        statsMap.set(monthKey, {
          month: monthName,
          year,
          monthNumber: month,
          income: 0,
          expense: 0,
          balance: 0
        })
      }

      const stat = statsMap.get(monthKey)!
      if (item.type === 'income') {
        stat.income += item.amount
      } else {
        stat.expense += item.amount
      }
      stat.balance = stat.income - stat.expense
    })

    // 转换为数组并按时间倒序排序
    return Array.from(statsMap.values()).sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year
      return b.monthNumber - a.monthNumber
    })
  }, [data])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount)
  }

  const renderMonthCard = ({ item }: { item: MonthlyStats }) => {
    return (
      <View className="p-4">
        <Card>
          <Card.Content>
            <Text className="text-xl font-bold mb-3">{item.month}</Text>
            <View className="gap-2">
              <View className="flex-row justify-between">
                <Text className="text-green-600 font-semibold">Thu nhập:</Text>
                <Text className="text-green-600 font-semibold">{formatCurrency(item.income)}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-red-600 font-semibold">Chi tiêu:</Text>
                <Text className="text-red-600 font-semibold">{formatCurrency(item.expense)}</Text>
              </View>
              <View className="border-t border-gray-300 pt-2 mt-2">
                <View className="flex-row justify-between">
                  <Text className="text-lg font-bold">Số dư:</Text>
                  <Text className={`text-lg font-bold ${item.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(item.balance)}
                  </Text>
                </View>
              </View>
            </View>
          </Card.Content>
        </Card>
      </View>
    )
  }

  // 计算总计
  const totalStats = useMemo(() => {
    return monthlyStats.reduce(
      (acc, item) => ({
        income: acc.income + item.income,
        expense: acc.expense + item.expense,
        balance: acc.balance + item.balance
      }),
      { income: 0, expense: 0, balance: 0 }
    )
  }, [monthlyStats])

  return (
    <View className="flex flex-1 bg-gray-50">
      <ScrollView
        refreshControl={<RefreshControl refreshing={refresh} onRefresh={handleRefresh} />}
      >
        {/* 总计卡片 */}
        {monthlyStats.length > 0 && (
          <View className="p-4">
            <Card className="bg-blue-50">
              <Card.Content>
                <Text className="text-2xl font-bold mb-4 text-center">Tổng kết</Text>
                <View className="gap-3">
                  <View className="flex-row justify-between">
                    <Text className="text-green-700 font-bold text-lg">Tổng thu nhập:</Text>
                    <Text className="text-green-700 font-bold text-lg">{formatCurrency(totalStats.income)}</Text>
                  </View>
                  <View className="flex-row justify-between">
                    <Text className="text-red-700 font-bold text-lg">Tổng chi tiêu:</Text>
                    <Text className="text-red-700 font-bold text-lg">{formatCurrency(totalStats.expense)}</Text>
                  </View>
                  <View className="border-t-2 border-gray-300 pt-3 mt-2">
                    <View className="flex-row justify-between">
                      <Text className="text-xl font-bold">Tổng số dư:</Text>
                      <Text className={`text-xl font-bold ${totalStats.balance >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                        {formatCurrency(totalStats.balance)}
                      </Text>
                    </View>
                  </View>
                </View>
              </Card.Content>
            </Card>
          </View>
        )}

        {/* 月度统计列表 */}
        {monthlyStats.length > 0 ? (
          <View>
            <Text className="text-xl font-bold px-4 py-2">Thống kê theo tháng</Text>
            <FlatList
              data={monthlyStats}
              keyExtractor={(item) => `${item.year}-${item.monthNumber}`}
              renderItem={renderMonthCard}
              scrollEnabled={false}
            />
          </View>
        ) : (
          <View className="flex-1 justify-center items-center p-8">
            <Text className="text-gray-500 text-lg">Chưa có dữ liệu</Text>
            <Text className="text-gray-400 text-sm mt-2">Hãy thêm giao dịch để xem thống kê</Text>
          </View>
        )}
      </ScrollView>
    </View>
  )
}

