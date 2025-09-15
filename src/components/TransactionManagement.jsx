import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Input } from '@/components/ui/input.jsx';
import {
  Search,
  Filter,
  Eye,
  CheckCircle,
  X,
  Clock,
  AlertTriangle,
  Download,
  RefreshCw,
  Plus,
  Minus,
  Gift,
  TrendingUp,
  Calendar,
  DollarSign,
  User,
  FileText
} from 'lucide-react';

function TransactionManagement({ transactions, onUpdateTransaction, onApproveTransaction, onRejectTransaction }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [dateRange, setDateRange] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedTransactions, setSelectedTransactions] = useState([]);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(15);

  // Filter transactions
  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = transaction.userPhone.includes(searchTerm) || 
                         transaction.id.toString().includes(searchTerm);
    
    const matchesType = filterType === 'all' || transaction.type === filterType;
    const matchesStatus = filterStatus === 'all' || transaction.status === filterStatus;
    
    let matchesDate = true;
    if (dateRange !== 'all') {
      const transactionDate = new Date(transaction.date);
      const today = new Date();
      
      switch (dateRange) {
        case 'today':
          matchesDate = transactionDate.toDateString() === today.toDateString();
          break;
        case 'week':
          const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
          matchesDate = transactionDate >= weekAgo;
          break;
        case 'month':
          const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
          matchesDate = transactionDate >= monthAgo;
          break;
      }
    }
    
    return matchesSearch && matchesType && matchesStatus && matchesDate;
  });

  // Sort transactions
  const sortedTransactions = [...filteredTransactions].sort((a, b) => {
    let aValue = a[sortBy];
    let bValue = b[sortBy];
    
    if (sortBy === 'amount') {
      aValue = parseFloat(aValue);
      bValue = parseFloat(bValue);
    } else if (sortBy === 'date') {
      aValue = new Date(aValue);
      bValue = new Date(bValue);
    }
    
    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  // Pagination
  const totalPages = Math.ceil(sortedTransactions.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedTransactions = sortedTransactions.slice(startIndex, startIndex + itemsPerPage);

  const handleSelectTransaction = (transactionId) => {
    setSelectedTransactions(prev => 
      prev.includes(transactionId) 
        ? prev.filter(id => id !== transactionId)
        : [...prev, transactionId]
    );
  };

  const handleSelectAll = () => {
    if (selectedTransactions.length === paginatedTransactions.length) {
      setSelectedTransactions([]);
    } else {
      setSelectedTransactions(paginatedTransactions.map(transaction => transaction.id));
    }
  };

  const getTransactionIcon = (type) => {
    switch (type) {
      case 'deposit': return <Plus className="h-4 w-4 text-green-500" />;
      case 'withdraw': return <Minus className="h-4 w-4 text-red-500" />;
      case 'bet': return <TrendingUp className="h-4 w-4 text-blue-500" />;
      case 'bonus': return <Gift className="h-4 w-4 text-yellow-500" />;
      default: return <DollarSign className="h-4 w-4 text-gray-500" />;
    }
  };

  const getTransactionText = (type) => {
    switch (type) {
      case 'deposit': return 'ฝากเงิน';
      case 'withdraw': return 'ถอนเงิน';
      case 'bet': return 'เดิมพัน';
      case 'bonus': return 'โบนัส';
      default: return 'ธุรกรรม';
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-500">สำเร็จ</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-500">รอดำเนินการ</Badge>;
      case 'failed':
        return <Badge className="bg-red-500">ล้มเหลว</Badge>;
      case 'cancelled':
        return <Badge className="bg-gray-500">ยกเลิก</Badge>;
      default:
        return <Badge variant="outline">ไม่ทราบสถานะ</Badge>;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'failed':
        return <X className="h-4 w-4 text-red-500" />;
      case 'cancelled':
        return <X className="h-4 w-4 text-gray-500" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-500" />;
    }
  };

  const handleApprove = (transactionId) => {
    onApproveTransaction(transactionId);
  };

  const handleReject = (transactionId) => {
    onRejectTransaction(transactionId);
  };

  const calculateStats = () => {
    const today = new Date().toDateString();
    const todayTransactions = transactions.filter(t => new Date(t.date).toDateString() === today);
    
    return {
      totalToday: todayTransactions.length,
      pendingCount: transactions.filter(t => t.status === 'pending').length,
      totalAmount: todayTransactions.reduce((sum, t) => {
        if (t.type === 'deposit' || t.type === 'bonus') return sum + t.amount;
        if (t.type === 'withdraw') return sum - t.amount;
        return sum;
      }, 0),
      depositToday: todayTransactions.filter(t => t.type === 'deposit').reduce((sum, t) => sum + t.amount, 0),
      withdrawToday: todayTransactions.filter(t => t.type === 'withdraw').reduce((sum, t) => sum + t.amount, 0)
    };
  };

  const stats = calculateStats();

  return (
    <div className="space-y-6">
      {/* Header and Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="bg-white/10 backdrop-blur-lg border-white/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-white text-sm">ธุรกรรมวันนี้</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-400">{stats.totalToday}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-white/10 backdrop-blur-lg border-white/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-white text-sm">รอดำเนินการ</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-400">{stats.pendingCount}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-white/10 backdrop-blur-lg border-white/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-white text-sm">ฝากวันนี้</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-400">
              ฿{stats.depositToday.toLocaleString()}
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-white/10 backdrop-blur-lg border-white/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-white text-sm">ถอนวันนี้</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-400">
              ฿{stats.withdrawToday.toLocaleString()}
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-white/10 backdrop-blur-lg border-white/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-white text-sm">สุทธิวันนี้</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${stats.totalAmount >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              ฿{stats.totalAmount.toLocaleString()}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Controls */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-white">จัดการธุรกรรม</h2>
          <p className="text-gray-300">จำนวนธุรกรรมทั้งหมด: {transactions.length} รายการ</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">
            <Download className="h-4 w-4 mr-2" />
            ส่งออก
          </Button>
          <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">
            <RefreshCw className="h-4 w-4 mr-2" />
            รีเฟรช
          </Button>
        </div>
      </div>

      {/* Search and Filter */}
      <Card className="bg-white/10 backdrop-blur-lg border-white/20">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
            <div className="lg:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="ค้นหาด้วยเบอร์โทรหรือ ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                />
              </div>
            </div>
            
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all" className="bg-gray-800">ทุกประเภท</option>
              <option value="deposit" className="bg-gray-800">ฝากเงิน</option>
              <option value="withdraw" className="bg-gray-800">ถอนเงิน</option>
              <option value="bet" className="bg-gray-800">เดิมพัน</option>
              <option value="bonus" className="bg-gray-800">โบนัส</option>
            </select>
            
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all" className="bg-gray-800">ทุกสถานะ</option>
              <option value="pending" className="bg-gray-800">รอดำเนินการ</option>
              <option value="completed" className="bg-gray-800">สำเร็จ</option>
              <option value="failed" className="bg-gray-800">ล้มเหลว</option>
              <option value="cancelled" className="bg-gray-800">ยกเลิก</option>
            </select>
            
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all" className="bg-gray-800">ทุกช่วงเวลา</option>
              <option value="today" className="bg-gray-800">วันนี้</option>
              <option value="week" className="bg-gray-800">7 วันที่แล้ว</option>
              <option value="month" className="bg-gray-800">30 วันที่แล้ว</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedTransactions.length > 0 && (
        <Card className="bg-blue-500/20 border-blue-500/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-blue-200">เลือกแล้ว {selectedTransactions.length} รายการ</span>
              <div className="flex space-x-2">
                <Button size="sm" className="bg-green-600 hover:bg-green-700">
                  อนุมัติทั้งหมด
                </Button>
                <Button size="sm" variant="destructive">
                  ปฏิเสธทั้งหมด
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Transactions Table */}
      <Card className="bg-white/10 backdrop-blur-lg border-white/20">
        <CardHeader>
          <CardTitle className="text-white">รายการธุรกรรม</CardTitle>
          <CardDescription className="text-gray-300">
            แสดง {startIndex + 1}-{Math.min(startIndex + itemsPerPage, sortedTransactions.length)} จาก {sortedTransactions.length} รายการ
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/20">
                  <th className="pb-3">
                    <input
                      type="checkbox"
                      checked={selectedTransactions.length === paginatedTransactions.length && paginatedTransactions.length > 0}
                      onChange={handleSelectAll}
                      className="rounded"
                    />
                  </th>
                  <th className="pb-3 text-gray-300">ID</th>
                  <th className="pb-3 text-gray-300">สมาชิก</th>
                  <th className="pb-3 text-gray-300">ประเภท</th>
                  <th className="pb-3 text-gray-300">จำนวน</th>
                  <th className="pb-3 text-gray-300">สถานะ</th>
                  <th className="pb-3 text-gray-300">วันที่</th>
                  <th className="pb-3 text-gray-300">การกระทำ</th>
                </tr>
              </thead>
              <tbody>
                {paginatedTransactions.map((transaction) => (
                  <tr key={transaction.id} className="border-b border-white/10 hover:bg-white/5">
                    <td className="py-4">
                      <input
                        type="checkbox"
                        checked={selectedTransactions.includes(transaction.id)}
                        onChange={() => handleSelectTransaction(transaction.id)}
                        className="rounded"
                      />
                    </td>
                    <td className="py-4">
                      <span className="font-mono text-sm text-gray-300">#{transaction.id}</span>
                    </td>
                    <td className="py-4">
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4 text-gray-400" />
                        <span className="text-white">{transaction.userPhone}</span>
                      </div>
                    </td>
                    <td className="py-4">
                      <div className="flex items-center space-x-2">
                        {getTransactionIcon(transaction.type)}
                        <span className="text-white">{getTransactionText(transaction.type)}</span>
                      </div>
                    </td>
                    <td className="py-4">
                      <span className={`font-semibold ${
                        transaction.type === 'withdraw' || transaction.type === 'bet' 
                          ? 'text-red-400' 
                          : 'text-green-400'
                      }`}>
                        {transaction.type === 'withdraw' || transaction.type === 'bet' ? '-' : '+'}
                        ฿{transaction.amount.toLocaleString()}
                      </span>
                    </td>
                    <td className="py-4">
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(transaction.status)}
                        {getStatusBadge(transaction.status)}
                      </div>
                    </td>
                    <td className="py-4">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-300">{transaction.date}</span>
                      </div>
                    </td>
                    <td className="py-4">
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setSelectedTransaction(transaction);
                            setShowDetailModal(true);
                          }}
                          className="text-white hover:bg-white/10"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {transaction.status === 'pending' && (
                          <>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleApprove(transaction.id)}
                              className="text-green-400 hover:bg-green-400/10"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleReject(transaction.id)}
                              className="text-red-400 hover:bg-red-400/10"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <div className="text-sm text-gray-300">
                แสดง {startIndex + 1}-{Math.min(startIndex + itemsPerPage, sortedTransactions.length)} จาก {sortedTransactions.length} รายการ
              </div>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="border-white/20 text-white hover:bg-white/10"
                >
                  ก่อนหน้า
                </Button>
                
                {[...Array(Math.min(5, totalPages))].map((_, i) => {
                  const pageNum = currentPage <= 3 ? i + 1 : currentPage - 2 + i;
                  if (pageNum > totalPages) return null;
                  
                  return (
                    <Button
                      key={pageNum}
                      variant={currentPage === pageNum ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(pageNum)}
                      className={currentPage === pageNum ? "bg-blue-600" : "border-white/20 text-white hover:bg-white/10"}
                    >
                      {pageNum}
                    </Button>
                  );
                })}
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="border-white/20 text-white hover:bg-white/10"
                >
                  ถัดไป
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Transaction Detail Modal */}
      {showDetailModal && selectedTransaction && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl bg-white/10 backdrop-blur-lg border-white/20 text-white">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>รายละเอียดธุรกรรม #{selectedTransaction.id}</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setShowDetailModal(false)} className="text-white hover:bg-white/10">
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-300">ประเภทธุรกรรม</label>
                  <div className="flex items-center space-x-2 mt-1">
                    {getTransactionIcon(selectedTransaction.type)}
                    <span>{getTransactionText(selectedTransaction.type)}</span>
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-300">สถานะ</label>
                  <div className="flex items-center space-x-2 mt-1">
                    {getStatusIcon(selectedTransaction.status)}
                    {getStatusBadge(selectedTransaction.status)}
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-300">เบอร์โทรสมาชิก</label>
                  <p className="font-semibold">{selectedTransaction.userPhone}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-300">จำนวนเงิน</label>
                  <p className="font-semibold text-lg">
                    {selectedTransaction.type === 'withdraw' || selectedTransaction.type === 'bet' ? '-' : '+'}
                    ฿{selectedTransaction.amount.toLocaleString()}
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-300">วันที่ทำรายการ</label>
                  <p>{selectedTransaction.date}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-300">หมายเหตุ</label>
                  <p>{selectedTransaction.note || 'ไม่มี'}</p>
                </div>
              </div>
              
              {selectedTransaction.status === 'pending' && (
                <div className="flex space-x-4 pt-4 border-t border-white/20">
                  <Button 
                    onClick={() => {
                      handleApprove(selectedTransaction.id);
                      setShowDetailModal(false);
                    }}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    อนุมัติ
                  </Button>
                  <Button 
                    onClick={() => {
                      handleReject(selectedTransaction.id);
                      setShowDetailModal(false);
                    }}
                    variant="destructive"
                    className="flex-1"
                  >
                    <X className="h-4 w-4 mr-2" />
                    ปฏิเสธ
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

export default TransactionManagement;
