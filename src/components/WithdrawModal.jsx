import { useState } from 'react';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import {
  X,
  CreditCard,
  Smartphone,
  Building,
  AlertCircle,
  CheckCircle,
  Clock,
  Info
} from 'lucide-react';

function WithdrawModal({ isOpen, onClose, onWithdraw, currentBalance }) {
  const [selectedMethod, setSelectedMethod] = useState('');
  const [amount, setAmount] = useState('');
  const [bankAccount, setBankAccount] = useState({
    bankName: '',
    accountNumber: '',
    accountName: ''
  });
  const [walletNumber, setWalletNumber] = useState('');
  const [step, setStep] = useState(1); // 1: เลือกวิธี, 2: กรอกข้อมูล, 3: ยืนยัน, 4: สำเร็จ
  const [withdrawInfo, setWithdrawInfo] = useState(null);

  const withdrawMethods = [
    {
      id: 'truewallet',
      name: 'TrueMoney Wallet',
      icon: <Smartphone className="h-6 w-6" />,
      fee: '0%',
      minAmount: 100,
      maxAmount: 50000,
      processingTime: '5-15 นาที',
      color: 'from-red-500 to-pink-500'
    },
    {
      id: 'bank',
      name: 'โอนผ่านธนาคาร',
      icon: <Building className="h-6 w-6" />,
      fee: '25 บาท',
      minAmount: 300,
      maxAmount: 500000,
      processingTime: '15-30 นาที',
      color: 'from-green-500 to-emerald-500'
    }
  ];

  const quickAmounts = [500, 1000, 2000, 5000, 10000, 20000];

  const banks = [
    'ธนาคารกสิกรไทย',
    'ธนาคารกรุงเทพ',
    'ธนาคารไทยพาณิชย์',
    'ธนาคารกรุงไทย',
    'ธนาคารทหารไทยธนชาต',
    'ธนาคารกรุงศรีอยุธยา',
    'ธนาคารออมสิน',
    'ธนาคารอาคารสงเคราะห์',
    'ธนาคารเกียรตินาคินภัทร',
    'ธนาคารซีไอเอ็มบี ไทย'
  ];

  const handleMethodSelect = (method) => {
    setSelectedMethod(method);
    setStep(2);
  };

  const handleSubmit = () => {
    const amountNum = parseFloat(amount);
    const method = withdrawMethods.find(m => m.id === selectedMethod);
    
    if (isNaN(amountNum) || amountNum < method.minAmount || amountNum > method.maxAmount) {
      alert(`กรุณากรอกจำนวนเงิน ${method.minAmount.toLocaleString()} - ${method.maxAmount.toLocaleString()} บาท`);
      return;
    }

    if (amountNum > currentBalance) {
      alert('จำนวนเงินที่ถอนมากกว่ายอดเงินคงเหลือ');
      return;
    }

    // ตรวจสอบข้อมูลตามวิธีการถอน
    if (selectedMethod === 'bank') {
      if (!bankAccount.bankName || !bankAccount.accountNumber || !bankAccount.accountName) {
        alert('กรุณากรอกข้อมูลบัญชีธนาคารให้ครบถ้วน');
        return;
      }
    } else if (selectedMethod === 'truewallet') {
      if (!walletNumber || walletNumber.length < 10) {
        alert('กรุณากรอกหมายเลขกระเป๋าเงินให้ถูกต้อง');
        return;
      }
    }

    const fee = method.fee === '0%' ? 0 : (method.fee.includes('บาท') ? 25 : amountNum * 0.025);
    const netAmount = amountNum - fee;

    const withdrawData = {
      method: method,
      amount: amountNum,
      fee: fee,
      netAmount: netAmount,
      transactionId: 'WTH' + Date.now(),
      bankAccount: selectedMethod === 'bank' ? bankAccount : null,
      walletNumber: selectedMethod === 'truewallet' ? walletNumber : null,
      status: 'pending'
    };

    setWithdrawInfo(withdrawData);
    setStep(3);
  };

  const handleConfirm = () => {
    setStep(4);
    // จำลองการประมวลผล
    setTimeout(() => {
      onWithdraw(withdrawInfo.amount);
      setTimeout(() => {
        handleClose();
      }, 3000);
    }, 2000);
  };

  const handleClose = () => {
    setStep(1);
    setSelectedMethod('');
    setAmount('');
    setBankAccount({ bankName: '', accountNumber: '', accountName: '' });
    setWalletNumber('');
    setWithdrawInfo(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl bg-white/10 backdrop-blur-lg border-white/20 text-white max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-xl">ถอนเงิน</CardTitle>
            <CardDescription className="text-gray-300">
              ยอดเงินที่สามารถถอนได้: ฿{currentBalance.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={handleClose} className="text-white hover:bg-white/10">
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>

        <CardContent>
          {step === 1 && (
            <div className="space-y-4">
              <div className="bg-blue-500/20 border border-blue-500/30 p-4 rounded-lg flex items-start space-x-3">
                <Info className="h-5 w-5 text-blue-400 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-blue-200">
                  <p className="font-semibold mb-1">ข้อมูลสำคัญเกี่ยวกับการถอนเงิน:</p>
                  <ul className="space-y-1 text-xs">
                    <li>• การถอนเงินจะใช้เวลาประมวลผล 5-30 นาที</li>
                    <li>• ตรวจสอบข้อมูลบัญชีให้ถูกต้องก่อนยืนยัน</li>
                    <li>• การถอนเงินจะไม่สามารถยกเลิกได้หลังจากยืนยันแล้ว</li>
                  </ul>
                </div>
              </div>

              <h3 className="text-lg font-semibold mb-4">เลือกวิธีการถอนเงิน</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {withdrawMethods.map((method) => (
                  <Card 
                    key={method.id}
                    className={`bg-gradient-to-r ${method.color} border-0 cursor-pointer hover:scale-105 transition-transform`}
                    onClick={() => handleMethodSelect(method.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-3 mb-3">
                        {method.icon}
                        <h4 className="font-semibold text-white">{method.name}</h4>
                      </div>
                      <div className="space-y-1 text-sm text-white/90">
                        <div className="flex justify-between">
                          <span>ค่าธรรมเนียม:</span>
                          <span>{method.fee}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>ขั้นต่ำ:</span>
                          <span>฿{method.minAmount.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>ขั้นสูง:</span>
                          <span>฿{method.maxAmount.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>เวลาดำเนินการ:</span>
                          <span>{method.processingTime}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm" onClick={() => setStep(1)} className="text-white hover:bg-white/10">
                  ← กลับ
                </Button>
                <h3 className="text-lg font-semibold">กรอกข้อมูลการถอนเงิน</h3>
              </div>

              <div className="bg-white/5 p-4 rounded-lg">
                <p className="text-sm text-gray-300 mb-2">วิธีการที่เลือก:</p>
                <p className="font-semibold">{withdrawMethods.find(m => m.id === selectedMethod)?.name}</p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">จำนวนเงิน (บาท)</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="กรอกจำนวนเงิน"
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <p className="text-sm font-medium mb-3">จำนวนเงินยอดนิยม</p>
                <div className="grid grid-cols-3 gap-2">
                  {quickAmounts.map((quickAmount) => (
                    <Button
                      key={quickAmount}
                      variant="outline"
                      size="sm"
                      onClick={() => setAmount(quickAmount.toString())}
                      className="border-white/20 text-white hover:bg-white/10"
                      disabled={quickAmount > currentBalance}
                    >
                      ฿{quickAmount.toLocaleString()}
                    </Button>
                  ))}
                </div>
              </div>

              {selectedMethod === 'bank' && (
                <div className="space-y-4">
                  <h4 className="font-semibold">ข้อมูลบัญชีธนาคาร</h4>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">ธนาคาร</label>
                    <select
                      value={bankAccount.bankName}
                      onChange={(e) => setBankAccount(prev => ({ ...prev, bankName: e.target.value }))}
                      className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">เลือกธนาคาร</option>
                      {banks.map((bank) => (
                        <option key={bank} value={bank} className="bg-gray-800">{bank}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">เลขที่บัญชี</label>
                    <input
                      type="text"
                      value={bankAccount.accountNumber}
                      onChange={(e) => setBankAccount(prev => ({ ...prev, accountNumber: e.target.value }))}
                      placeholder="กรอกเลขที่บัญชี"
                      className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">ชื่อบัญชี</label>
                    <input
                      type="text"
                      value={bankAccount.accountName}
                      onChange={(e) => setBankAccount(prev => ({ ...prev, accountName: e.target.value }))}
                      placeholder="กรอกชื่อบัญชี"
                      className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              )}

              {selectedMethod === 'truewallet' && (
                <div>
                  <label className="block text-sm font-medium mb-2">หมายเลขกระเป๋าเงิน TrueMoney</label>
                  <input
                    type="text"
                    value={walletNumber}
                    onChange={(e) => setWalletNumber(e.target.value)}
                    placeholder="กรอกหมายเลขโทรศัพท์"
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}

              <Button onClick={handleSubmit} className="w-full bg-blue-600 hover:bg-blue-700">
                ดำเนินการต่อ
              </Button>
            </div>
          )}

          {step === 3 && withdrawInfo && (
            <div className="space-y-6">
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm" onClick={() => setStep(2)} className="text-white hover:bg-white/10">
                  ← กลับ
                </Button>
                <h3 className="text-lg font-semibold">ยืนยันการถอนเงิน</h3>
              </div>

              <div className="bg-white/5 p-4 rounded-lg space-y-3">
                <h4 className="font-semibold">รายละเอียดการถอนเงิน</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>วิธีการถอน:</span>
                    <span>{withdrawInfo.method.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>จำนวนเงิน:</span>
                    <span>฿{withdrawInfo.amount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ค่าธรรมเนียม:</span>
                    <span>฿{withdrawInfo.fee.toLocaleString()}</span>
                  </div>
                  <hr className="border-white/20" />
                  <div className="flex justify-between font-semibold text-lg">
                    <span>จำนวนเงินที่ได้รับ:</span>
                    <span className="text-green-400">฿{withdrawInfo.netAmount.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {withdrawInfo.bankAccount && (
                <div className="bg-white/5 p-4 rounded-lg">
                  <h4 className="font-semibold mb-3">ข้อมูลบัญชีปลายทาง</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>ธนาคาร:</span>
                      <span>{withdrawInfo.bankAccount.bankName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>เลขที่บัญชี:</span>
                      <span>{withdrawInfo.bankAccount.accountNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>ชื่อบัญชี:</span>
                      <span>{withdrawInfo.bankAccount.accountName}</span>
                    </div>
                  </div>
                </div>
              )}

              {withdrawInfo.walletNumber && (
                <div className="bg-white/5 p-4 rounded-lg">
                  <h4 className="font-semibold mb-3">ข้อมูลกระเป๋าเงินปลายทาง</h4>
                  <div className="flex justify-between text-sm">
                    <span>หมายเลขกระเป๋าเงิน:</span>
                    <span>{withdrawInfo.walletNumber}</span>
                  </div>
                </div>
              )}

              <div className="bg-yellow-500/20 border border-yellow-500/30 p-4 rounded-lg">
                <div className="flex items-start space-x-3">
                  <AlertCircle className="h-5 w-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-yellow-200">
                    <p className="font-semibold mb-1">กรุณาตรวจสอบข้อมูลให้ถูกต้อง</p>
                    <p>การถอนเงินจะไม่สามารถยกเลิกได้หลังจากยืนยันแล้ว</p>
                  </div>
                </div>
              </div>

              <div className="flex space-x-4">
                <Button variant="outline" onClick={() => setStep(2)} className="flex-1 border-white/20 text-white hover:bg-white/10">
                  แก้ไขข้อมูล
                </Button>
                <Button onClick={handleConfirm} className="flex-1 bg-red-600 hover:bg-red-700">
                  ยืนยันการถอนเงิน
                </Button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="text-center space-y-6">
              <div className="flex justify-center">
                <CheckCircle className="h-16 w-16 text-green-500" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">ส่งคำขอถอนเงินสำเร็จ</h3>
                <p className="text-gray-300">คำขอถอนเงินของคุณได้รับการประมวลผลแล้ว</p>
              </div>
              <div className="bg-white/5 p-4 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span>หมายเลขอ้างอิง:</span>
                  <span className="font-mono">{withdrawInfo?.transactionId}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>จำนวนเงินที่ถอน:</span>
                  <span>฿{withdrawInfo?.netAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>สถานะ:</span>
                  <Badge className="bg-yellow-500">กำลังดำเนินการ</Badge>
                </div>
              </div>
              <div className="bg-blue-500/20 border border-blue-500/30 p-4 rounded-lg">
                <p className="text-sm text-blue-200">
                  เงินจะเข้าบัญชีของคุณภายใน {withdrawInfo?.method.processingTime}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default WithdrawModal;
