import { View, Text, FlatList, RefreshControl, ScrollView, Dimensions } from 'react-native'
import React, { useCallback, useMemo, useState } from 'react'
import { transaction } from '@/types/transaction'
import { useSQLiteContext } from 'expo-sqlite'
import { useFocusEffect } from 'expo-router'
import { getAll } from '@/db'
import { Card } from 'react-native-paper'
import { BarChart, PieChart } from 'react-native-chart-kit'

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

  // Chuẩn bị dữ liệu cho biểu đồ cột (lấy 6 tháng gần nhất)
  const chartData = useMemo(() => {
    const recentMonths = monthlyStats.slice(0, 6).reverse() // Lấy 6 tháng gần nhất và đảo ngược để hiển thị từ cũ đến mới
    
    if (recentMonths.length === 0) {
      return {
        labels: ['Chưa có dữ liệu'],
        datasets: [{ data: [0] }]
      }
    }
    
    const labels = recentMonths.map(item => {
      const date = new Date(item.year, item.monthNumber - 1)
      return date.toLocaleString('vi-VN', { month: 'short' })
    })
    
    const incomeData = recentMonths.map(item => item.income)
    const expenseData = recentMonths.map(item => item.expense)

    return {
      labels: labels,
      datasets: [
        {
          data: incomeData,
          color: (opacity = 1) => `rgba(34, 197, 94, ${opacity})`, // Màu xanh lá
          strokeWidth: 2
        },
        {
          data: expenseData,
          color: (opacity = 1) => `rgba(239, 68, 68, ${opacity})`, // Màu đỏ
          strokeWidth: 2
        }
      ],
      legend: ['Thu nhập', 'Chi tiêu']
    }
  }, [monthlyStats])

  // Chuẩn bị dữ liệu cho biểu đồ tròn
  const pieChartData = useMemo(() => {
    if (totalStats.income === 0 && totalStats.expense === 0) {
      return [
        {
          name: 'Chưa có dữ liệu',
          amount: 1,
          color: '#9CA3AF',
          legendFontColor: '#7F7F7F',
          legendFontSize: 12
        }
      ]
    }

    return [
      {
        name: 'Thu nhập',
        amount: totalStats.income,
        color: '#22C55E',
        legendFontColor: '#7F7F7F',
        legendFontSize: 14
      },
      {
        name: 'Chi tiêu',
        amount: totalStats.expense,
        color: '#EF4444',
        legendFontColor: '#7F7F7F',
        legendFontSize: 14
      }
    ]
  }, [totalStats])

  const screenWidth = Dimensions.get('window').width

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: '#ffa726'
    }
  }

  return (
    <View className="flex flex-1 bg-gray-50">
      <ScrollView
        refreshControl={<RefreshControl refreshing={refresh} onRefresh={handleRefresh} />}
      >
        {/* Tổng kết và biểu đồ tròn */}
        {monthlyStats.length > 0 && (
          <>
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

            {/* Biểu đồ tròn - Tỷ lệ thu nhập và chi tiêu */}
            <View className="p-4">
              <Card>
                <Card.Content>
                  <Text className="text-xl font-bold mb-4 text-center">Tỷ lệ Thu nhập và Chi tiêu</Text>
                  <View className="items-center">
                    <PieChart
                      data={pieChartData}
                      width={screenWidth - 80}
                      height={220}
                      chartConfig={chartConfig}
                      accessor="amount"
                      backgroundColor="transparent"
                      paddingLeft="15"
                      absolute
                    />
                  </View>
                </Card.Content>
              </Card>
            </View>

            {/* Biểu đồ cột - Thu nhập và chi tiêu theo tháng */}
            {chartData.labels.length > 0 && chartData.labels[0] !== 'Chưa có dữ liệu' && (
              <View className="p-4">
                <Card>
                  <Card.Content>
                    <Text className="text-xl font-bold mb-4 text-center">Thu nhập và Chi tiêu theo tháng</Text>
                    <View className="items-center">
                      <BarChart
                        data={chartData}
                        width={screenWidth - 80}
                        height={220}
                        yAxisLabel=""
                        yAxisSuffix=""
                        chartConfig={{
                          ...chartConfig,
                          barPercentage: 0.7,
                          color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                          propsForBackgroundLines: {
                            strokeDasharray: ""
                          }
                        }}
                        verticalLabelRotation={30}
                        showValuesOnTopOfBars
                        fromZero
                        withInnerLines={false}
                      />
                    </View>
                    <View className="flex-row justify-center gap-4 mt-4">
                      <View className="flex-row items-center gap-2">
                        <View className="w-4 h-4 bg-green-500 rounded" />
                        <Text className="text-sm">Thu nhập</Text>
                      </View>
                      <View className="flex-row items-center gap-2">
                        <View className="w-4 h-4 bg-red-500 rounded" />
                        <Text className="text-sm">Chi tiêu</Text>
                      </View>
                    </View>
                  </Card.Content>
                </Card>
              </View>
            )}
          </>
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

