import { useState } from 'react';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import {
  X,
  CreditCard,
  Smartphone,
  Building,
  QrCode,
  Copy,
  CheckCircle,
  Clock
} from 'lucide-react';

function DepositModal({ isOpen, onClose, onDeposit, currentBalance }) {
  const [selectedMethod, setSelectedMethod] = useState('');
  const [amount, setAmount] = useState('');
  const [step, setStep] = useState(1); // 1: เลือกวิธี, 2: กรอกจำนวน, 3: ชำระเงิน, 4: รอยืนยัน
  const [paymentInfo, setPaymentInfo] = useState(null);

  const depositMethods = [
    {
      id: 'truewallet',
      name: 'TrueMoney Wallet',
      icon: <Smartphone className="h-6 w-6" />,
      fee: '0%',
      minAmount: 100,
      maxAmount: 50000,
      processingTime: 'ทันที',
      color: 'from-red-500 to-pink-500'
    },
    {
      id: 'promptpay',
      name: 'PromptPay',
      icon: <QrCode className="h-6 w-6" />,
      fee: '0%',
      minAmount: 50,
      maxAmount: 100000,
      processingTime: 'ทันที',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      id: 'bank',
      name: 'โอนผ่านธนาคาร',
      icon: <Building className="h-6 w-6" />,
      fee: '0%',
      minAmount: 100,
      maxAmount: 500000,
      processingTime: '1-5 นาที',
      color: 'from-green-500 to-emerald-500'
    },
    {
      id: 'credit',
      name: 'บัตรเครดิต/เดบิต',
      icon: <CreditCard className="h-6 w-6" />,
      fee: '2.5%',
      minAmount: 100,
      maxAmount: 100000,
      processingTime: 'ทันที',
      color: 'from-purple-500 to-violet-500'
    }
  ];

  const quickAmounts = [100, 500, 1000, 2000, 5000, 10000];

  const handleMethodSelect = (method) => {
    setSelectedMethod(method);
    setStep(2);
  };

  const handleAmountSubmit = () => {
    const amountNum = parseFloat(amount);
    const method = depositMethods.find(m => m.id === selectedMethod);
    
    if (isNaN(amountNum) || amountNum < method.minAmount || amountNum > method.maxAmount) {
      alert(`กรุณากรอกจำนวนเงิน ${method.minAmount.toLocaleString()} - ${method.maxAmount.toLocaleString()} บาท`);
      return;
    }

    // สร้างข้อมูลการชำระเงิน
    const paymentData = {
      method: method,
      amount: amountNum,
      fee: method.fee === '0%' ? 0 : amountNum * 0.025,
      total: method.fee === '0%' ? amountNum : amountNum + (amountNum * 0.025),
      transactionId: 'TXN' + Date.now(),
      qrCode: selectedMethod === 'promptpay' ? generateQRCode() : null,
      bankAccount: selectedMethod === 'bank' ? generateBankAccount() : null,
      walletNumber: selectedMethod === 'truewallet' ? '0812345678' : null
    };

    setPaymentInfo(paymentData);
    setStep(3);
  };

  const generateQRCode = () => {
    return 'data:image/svg+xml;base64,' + btoa(`
      <svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="200" fill="white"/>
        <rect x="20" y="20" width="160" height="160" fill="black"/>
        <rect x="40" y="40" width="120" height="120" fill="white"/>
        <text x="100" y="105" text-anchor="middle" font-family="Arial" font-size="12" fill="black">QR Code</text>
        <text x="100" y="125" text-anchor="middle" font-family="Arial" font-size="8" fill="black">PromptPay</text>
      </svg>
    `);
  };

  const generateBankAccount = () => {
    return {
      bankName: 'ธนาคารกสิกรไทย',
      accountNumber: '123-4-56789-0',
      accountName: 'บริษัท คาสิโน ออนไลน์ จำกัด'
    };
  };

  const handlePaymentConfirm = () => {
    setStep(4);
    // จำลองการรอยืนยัน 3 วินาที
    setTimeout(() => {
      onDeposit(paymentInfo.amount);
      handleClose();
    }, 3000);
  };

  const handleClose = () => {
    setStep(1);
    setSelectedMethod('');
    setAmount('');
    setPaymentInfo(null);
    onClose();
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('คัดลอกแล้ว!');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl bg-white/10 backdrop-blur-lg border-white/20 text-white max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-xl">ฝากเงิน</CardTitle>
            <CardDescription className="text-gray-300">
              ยอดเงินปัจจุบัน: ฿{currentBalance.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={handleClose} className="text-white hover:bg-white/10">
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>

        <CardContent>
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold mb-4">เลือกวิธีการฝากเงิน</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {depositMethods.map((method) => (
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
                <h3 className="text-lg font-semibold">กรอกจำนวนเงิน</h3>
              </div>

              <div className="bg-white/5 p-4 rounded-lg">
                <p className="text-sm text-gray-300 mb-2">วิธีการที่เลือก:</p>
                <p className="font-semibold">{depositMethods.find(m => m.id === selectedMethod)?.name}</p>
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
                    >
                      ฿{quickAmount.toLocaleString()}
                    </Button>
                  ))}
                </div>
              </div>

              <Button onClick={handleAmountSubmit} className="w-full bg-blue-600 hover:bg-blue-700">
                ดำเนินการต่อ
              </Button>
            </div>
          )}

          {step === 3 && paymentInfo && (
            <div className="space-y-6">
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm" onClick={() => setStep(2)} className="text-white hover:bg-white/10">
                  ← กลับ
                </Button>
                <h3 className="text-lg font-semibold">ชำระเงิน</h3>
              </div>

              <div className="bg-white/5 p-4 rounded-lg space-y-3">
                <div className="flex justify-between">
                  <span>จำนวนเงิน:</span>
                  <span>฿{paymentInfo.amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>ค่าธรรมเนียม:</span>
                  <span>฿{paymentInfo.fee.toLocaleString()}</span>
                </div>
                <hr className="border-white/20" />
                <div className="flex justify-between font-semibold text-lg">
                  <span>ยอดรวม:</span>
                  <span>฿{paymentInfo.total.toLocaleString()}</span>
                </div>
              </div>

              {selectedMethod === 'promptpay' && (
                <div className="text-center space-y-4">
                  <p className="text-sm text-gray-300">สแกน QR Code เพื่อชำระเงิน</p>
                  <div className="flex justify-center">
                    <img src={paymentInfo.qrCode} alt="QR Code" className="w-48 h-48 bg-white rounded-lg" />
                  </div>
                  <p className="text-xs text-gray-400">หมายเลขอ้างอิง: {paymentInfo.transactionId}</p>
                </div>
              )}

              {selectedMethod === 'bank' && paymentInfo.bankAccount && (
                <div className="space-y-4">
                  <p className="text-sm text-gray-300">โอนเงินไปยังบัญชีธนาคาร</p>
                  <div className="bg-white/5 p-4 rounded-lg space-y-2">
                    <div className="flex justify-between items-center">
                      <span>ธนาคาร:</span>
                      <span>{paymentInfo.bankAccount.bankName}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>เลขบัญชี:</span>
                      <div className="flex items-center space-x-2">
                        <span>{paymentInfo.bankAccount.accountNumber}</span>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          onClick={() => copyToClipboard(paymentInfo.bankAccount.accountNumber)}
                          className="text-white hover:bg-white/10"
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>ชื่อบัญชี:</span>
                      <span>{paymentInfo.bankAccount.accountName}</span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400">หมายเลขอ้างอิง: {paymentInfo.transactionId}</p>
                </div>
              )}

              {selectedMethod === 'truewallet' && (
                <div className="space-y-4">
                  <p className="text-sm text-gray-300">โอนเงินผ่าน TrueMoney Wallet</p>
                  <div className="bg-white/5 p-4 rounded-lg">
                    <div className="flex justify-between items-center">
                      <span>หมายเลขกระเป๋าเงิน:</span>
                      <div className="flex items-center space-x-2">
                        <span>{paymentInfo.walletNumber}</span>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          onClick={() => copyToClipboard(paymentInfo.walletNumber)}
                          className="text-white hover:bg-white/10"
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400">หมายเลขอ้างอิง: {paymentInfo.transactionId}</p>
                </div>
              )}

              <div className="bg-yellow-500/20 border border-yellow-500/30 p-4 rounded-lg">
                <p className="text-sm text-yellow-200">
                  <strong>หมายเหตุ:</strong> กรุณาโอนเงินตามจำนวนที่ระบุ และกดปุ่ม "ยืนยันการชำระเงิน" เมื่อโอนเงินเรียบร้อยแล้ว
                </p>
              </div>

              <Button onClick={handlePaymentConfirm} className="w-full bg-green-600 hover:bg-green-700">
                ยืนยันการชำระเงิน
              </Button>
            </div>
          )}

          {step === 4 && (
            <div className="text-center space-y-6">
              <div className="flex justify-center">
                <Clock className="h-16 w-16 text-yellow-500 animate-spin" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">กำลังตรวจสอบการชำระเงิน</h3>
                <p className="text-gray-300">กรุณารอสักครู่ ระบบกำลังตรวจสอบการโอนเงินของคุณ</p>
              </div>
              <div className="bg-white/5 p-4 rounded-lg">
                <p className="text-sm">หมายเลขอ้างอิง: {paymentInfo?.transactionId}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default DepositModal;
