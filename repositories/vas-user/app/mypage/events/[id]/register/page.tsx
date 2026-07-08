"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Users,
  MapPin,
  Check,
  ChevronRight,
  User,
  UserPlus,
  Link2,
  Calendar,
  Mail,
  Minus,
  Plus,
  Info,
  CreditCard,
  Tag,
  Clock,
  X,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { mockEvents, mockUsers } from "@/lib/mock-event-data";
import { EventPricingEngine, type Seat } from "@/lib/event-pricing-engine";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  checkMemberExistence,
  type MemberExistenceResult,
} from "@/lib/member-service";
import { useToast } from "@/hooks/use-toast";
import { useEventCart } from "@/contexts/event-cart-context";
import { ParticipantCard } from "@/components/group-message-card";
import type { MessageMode } from "@/lib/group-message-card-types";

// Mock sub users
const mockSubUsers = [
  { id: "sub-1", name: "山田花子", email: "yamada@example.com" },
  { id: "sub-2", name: "佐藤一郎", email: "sato@example.com" },
];

interface GroupMember {
  email: string;
  name: string;
  participant_id?: string;
  message_mode?: MessageMode;
  template_id?: string | null;
  message_content?: string;
}

interface ValidationError {
  field: string;
  index?: number;
  message: string;
}

export default function EventRegisterPageV2() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const eventId = params.id as string;
  const { toast } = useToast();
  const fromCart = searchParams.get("from") === "cart";
  const { updateItem } = useEventCart();

  const [currentUser] = useState(mockUsers[0]);
  const event = mockEvents.find((e) => e.id === eventId);

  // Registration mode
  const [registrationMode, setRegistrationMode] = useState<
    "solo" | "group" | "sub"
  >("solo");

  // Group registration
  const [groupSize, setGroupSize] = useState(2); // Min 2 (applicant + 1)
  const [groupMembers, setGroupMembers] = useState<GroupMember[]>([
    {
      email: "",
      name: "",
      participant_id: `p-0-${Date.now()}`,
      message_mode: "template",
      template_id: null,
      message_content: "",
    },
  ]);
  const [groupPurchaseType, setGroupPurchaseType] = useState<"gift" | "proxy">(
    "proxy",
  );
  const [paymentTiming, setPaymentTiming] = useState<
    "now" | "separate" | "later"
  >("now");

  // Sub user registration
  const [selectedSubUser, setSelectedSubUser] = useState<string>("");

  // Seat selection
  const [selectedSeats, setSelectedSeats] = useState<Seat[]>([]);
  const [selectedZone, setSelectedZone] = useState<string | null>(null);

  // Coupon
  const [couponCode, setCouponCode] = useState("");

  // Payment
  const [paymentMethod, setPaymentMethod] = useState("credit");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCVV, setCardCVV] = useState("");
  const [cardName, setCardName] = useState("");

  // Validation
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>(
    [],
  );
  const [isValidating, setIsValidating] = useState(false);
  const [showNonMemberDialog, setShowNonMemberDialog] = useState(false);
  const [nonMemberEmails, setNonMemberEmails] = useState<string[]>([]);
  const [memberCheckResults, setMemberCheckResults] = useState<
    MemberExistenceResult[]
  >([]);

  if (!event) return <div>Event not found</div>;

  const priceInfo = EventPricingEngine.calculatePrice(currentUser, event);
  const isOffline = event.type.includes("オフライン");

  // Calculate participants count
  const participantsCount =
    registrationMode === "solo"
      ? 1
      : registrationMode === "sub"
        ? 2
        : groupSize;

  // Calculate prices
  const subtotal = priceInfo.price * participantsCount;
  const discount = 0; // Coupon discount
  const total = subtotal - discount;

  const requiredSeats = participantsCount;
  const canProceed = !isOffline || selectedSeats.length === requiredSeats;

  const handleSeatClick = (seat: Seat) => {
    if (seat.status === "reserved") return;

    const isSelected = selectedSeats.some(
      (s) => s.row === seat.row && s.seatNumber === seat.seatNumber,
    );

    setSelectedSeats((prev) => {
      if (isSelected) {
        return prev.filter(
          (s) => !(s.row === seat.row && s.seatNumber === seat.seatNumber),
        );
      } else {
        if (prev.length >= requiredSeats) {
          // Replace oldest selection
          return [...prev.slice(1), { ...seat, zone: selectedZone || "" }];
        }
        return [...prev, { ...seat, zone: selectedZone || "" }];
      }
    });
  };

  const handleGroupSizeChange = (delta: number) => {
    const newSize = Math.max(2, Math.min(10, groupSize + delta));
    setGroupSize(newSize);

    // Adjust members array
    const membersCount = newSize - 1; // Exclude applicant
    const currentMembers = groupMembers.length;

    if (membersCount > currentMembers) {
      setGroupMembers([
        ...groupMembers,
        ...Array.from({ length: membersCount - currentMembers }, (_, i) => ({
          email: "",
          name: "",
          participant_id: `p-${currentMembers + i}-${Date.now()}`,
          message_mode: "template" as MessageMode,
          template_id: null as string | null,
          message_content: "",
        })),
      ]);
    } else if (membersCount < currentMembers) {
      setGroupMembers(groupMembers.slice(0, membersCount));
    }

    // Reset seats
    setSelectedSeats([]);
  };

  const updateGroupMember = (
    index: number,
    field: "email" | "name",
    value: string,
  ) => {
    const updated = [...groupMembers];
    updated[index] = { ...updated[index], [field]: value };
    setGroupMembers(updated);
  };

  const updateGroupMemberPatch = (
    index: number,
    patch: Partial<GroupMember>,
  ) => {
    setGroupMembers((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], ...patch };
      return updated;
    });
  };

  const isGiftPurchase =
    registrationMode === "group" && groupPurchaseType === "gift";
  const isProxyPurchase =
    registrationMode === "group" && groupPurchaseType === "proxy";
  const isSeparatePayment =
    (registrationMode === "group" || registrationMode === "sub") &&
    paymentTiming === "separate";

  // ============================================
  // PRE-CONFIRMATION VALIDATION
  // ============================================

  const validateForm = (): ValidationError[] => {
    const errors: ValidationError[] = [];

    // GROUP REGISTRATION VALIDATION
    if (registrationMode === "group") {
      groupMembers.forEach((member, index) => {
        // Email required
        if (!member.email.trim()) {
          errors.push({
            field: "email",
            index,
            message: `参加者${index + 2}: メールアドレスは必須です`,
          });
        }
        // Email format
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(member.email)) {
          errors.push({
            field: "email",
            index,
            message: `参加者${index + 2}: 有効なメールアドレスを入力してください`,
          });
        }
        // No duplicate with purchaser
        else if (
          member.email.toLowerCase() === currentUser.email?.toLowerCase()
        ) {
          errors.push({
            field: "email",
            index,
            message: `参加者${index + 2}: 申込者と同じメールアドレスは使用できません`,
          });
        }
      });

      // Check for duplicate emails within group
      const emails = groupMembers
        .map((m) => m.email.toLowerCase())
        .filter((e) => e);
      const duplicates = emails.filter(
        (email, index) => emails.indexOf(email) !== index,
      );
      if (duplicates.length > 0) {
        groupMembers.forEach((member, index) => {
          if (duplicates.includes(member.email.toLowerCase())) {
            errors.push({
              field: "email",
              index,
              message: `参加者${index + 2}: 同じメールアドレスが複数回入力されています`,
            });
          }
        });
      }
    }

    // SUB USER VALIDATION
    if (registrationMode === "sub" && !selectedSubUser) {
      errors.push({
        field: "subUser",
        message: "共同利用者を選択してください",
      });
    }

    // SEAT SELECTION VALIDATION (offline events)
    if (isOffline && selectedSeats.length !== requiredSeats) {
      errors.push({
        field: "seats",
        message: `${requiredSeats}席を選択してください（現在${selectedSeats.length}席選択済み）`,
      });
    }

    // PAYMENT METHOD VALIDATION (only for credit card)
    if (paymentMethod === "credit") {
      if (!cardNumber.trim()) {
        errors.push({
          field: "cardNumber",
          message: "カード番号を入力してください",
        });
      } else if (cardNumber.replace(/\s/g, "").length < 13) {
        errors.push({
          field: "cardNumber",
          message: "カード番号が正しくありません（最低13桁）",
        });
      }

      if (!cardExpiry.trim()) {
        errors.push({
          field: "cardExpiry",
          message: "有効期限を入力してください",
        });
      } else if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        errors.push({
          field: "cardExpiry",
          message: "有効期限の形式が正しくありません（MM/YY）",
        });
      }

      if (!cardCVV.trim()) {
        errors.push({ field: "cardCVV", message: "CVVを入力してください" });
      } else if (cardCVV.length < 3) {
        errors.push({
          field: "cardCVV",
          message: "CVVは3桁または4桁で入力してください",
        });
      }

      if (!cardName.trim()) {
        errors.push({
          field: "cardName",
          message: "カード名義を入力してください",
        });
      }
    }
    // Bank transfer - no validation needed, just selected

    return errors;
  };

  const handleConfirm = async () => {
    // STEP 1: BASIC VALIDATION
    const errors = validateForm();
    setValidationErrors(errors);

    if (errors.length > 0) {
      toast({
        title: "入力エラー",
        description: "入力内容を確認してください",
        variant: "destructive",
      });
      // Scroll to first error
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    // STEP 2: MEMBER EXISTENCE CHECK (for group registration)
    if (registrationMode === "group") {
      setIsValidating(true);

      try {
        const emails = groupMembers.map((m) => m.email);
        const results = await checkMemberExistence(emails);
        setMemberCheckResults(results);

        // Find non-members
        const nonMembers = results.filter((r) => !r.exists).map((r) => r.email);

        if (nonMembers.length > 0) {
          // Show warning dialog
          setNonMemberEmails(nonMembers);
          setShowNonMemberDialog(true);
          setIsValidating(false);
          return;
        }

        // All members exist - proceed
        proceedToCompletion(results);
      } catch (error) {
        toast({
          title: "エラー",
          description: "会員確認中にエラーが発生しました",
          variant: "destructive",
        });
        setIsValidating(false);
      }
    } else {
      // Solo or sub mode - proceed directly
      proceedToCompletion([]);
    }
  };

  const proceedToCompletion = (memberResults: MemberExistenceResult[]) => {
    setIsValidating(false);

    // Prepare registration data
    const registrationData = {
      eventId,
      registrationMode,
      participantsCount,
      groupMembers: registrationMode === "group" ? groupMembers : [],
      memberCheckResults: memberResults,
      selectedSubUser,
      selectedSeats: selectedSeats.map((s) => s.id),
      couponCode,
      paymentMethod,
      total,
    };

    // Navigate to completion page with data
    const params = new URLSearchParams({
      data: JSON.stringify(registrationData),
    });

    router.push(`/mypage/events/complete?${params.toString()}`);
  };

  const handleProceedWithNonMembers = () => {
    setShowNonMemberDialog(false);
    proceedToCompletion(memberCheckResults);
  };

  /** When editing from cart: validate (no payment), update cart item, then go back to checkout */
  const handleSaveAndBackToCart = () => {
    const errors = validateForm().filter(
      (e) =>
        !["cardNumber", "cardExpiry", "cardCVV", "cardName"].includes(e.field),
    );
    setValidationErrors(errors);
    if (errors.length > 0) {
      toast({
        title: "入力エラー",
        description: "入力内容を確認してください",
        variant: "destructive",
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const participationType =
      registrationMode === "solo"
        ? "個人"
        : registrationMode === "group"
          ? "グループ"
          : "副登録";
    const participants =
      registrationMode === "group"
        ? groupMembers.map((m) => ({ name: m.name, email: m.email }))
        : [];
    const seatSelection = selectedSeats.map((s) => s.seatNumber);
    const subtotal = priceInfo.price * participantsCount;
    updateItem(eventId, {
      participation_type: participationType,
      participants,
      seat_selection: seatSelection,
      coupon_code: couponCode,
      payment_timing: paymentTiming,
      subtotal,
    });
    toast({ title: "保存しました", description: "カートに戻ります" });
    router.push("/mypage/cart/checkout");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
        <div className="px-4 py-4 max-w-7xl mx-auto">
          {fromCart ? (
            <Link
              href="/mypage/cart/checkout"
              className="inline-flex items-center text-sm text-slate-500 hover:text-blue-600 transition-colors font-medium mb-3"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              カート・チェックアウトに戻る
            </Link>
          ) : (
            <Link
              href={`/mypage/events/${eventId}`}
              className="inline-flex items-center text-sm text-slate-500 hover:text-blue-600 transition-colors font-medium mb-3"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              イベント詳細に戻る
            </Link>
          )}
          <h1 className="text-2xl font-bold text-slate-900">
            {fromCart ? "申込内容の編集" : "イベント申込"}
          </h1>
          <p className="text-sm text-slate-600 mt-1">{event.title}</p>
        </div>
      </div>

      {/* Main Content - 2 Column Layout */}
      <div className="p-4 md:p-6 max-w-7xl mx-auto">
        {/* Error Summary Banner */}
        {validationErrors.length > 0 && (
          <Alert
            variant="destructive"
            className="mb-6 animate-in fade-in slide-in-from-top-2"
          >
            <AlertCircle className="h-5 w-5" />
            <AlertDescription>
              <p className="font-bold mb-2">入力内容に誤りがあります</p>
              <ul className="space-y-1 text-sm">
                {validationErrors.slice(0, 5).map((error, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-red-600 mt-0.5">•</span>
                    <span>{error.message}</span>
                  </li>
                ))}
                {validationErrors.length > 5 && (
                  <li className="text-xs opacity-75">
                    ... 他 {validationErrors.length - 5} 件のエラー
                  </li>
                )}
              </ul>
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
          {/* LEFT COLUMN: 明細 (Details) */}
          <div className="space-y-6">
            {/* 1️⃣ 申込内容 */}
            <Card className="border-slate-200 shadow-md">
              <CardHeader className="border-b bg-slate-50">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-blue-600" />
                  申込内容
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <span className="text-sm text-slate-600">イベント名</span>
                    <span className="font-bold text-slate-900 text-right">
                      {event.title}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">開催日時</span>
                    <span className="font-medium text-slate-900">
                      {event.startDate}
                    </span>
                  </div>
                  {event.venue && (
                    <div className="flex justify-between items-start">
                      <span className="text-sm text-slate-600">会場</span>
                      <span className="font-medium text-slate-900 text-right">
                        {event.venue.name}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">
                      1名あたりの料金
                    </span>
                    <div className="text-right">
                      <span className="font-bold text-blue-900 text-xl">
                        ¥{priceInfo.price.toLocaleString()}
                      </span>
                      <p className="text-xs text-slate-500">
                        {priceInfo.ruleName}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Remaining seats */}
                {event.capacity && (
                  <Alert className="border-amber-200 bg-amber-50">
                    <Info className="h-4 w-4 text-amber-600" />
                    <AlertDescription className="text-sm text-amber-800">
                      残り{" "}
                      <span className="font-bold">
                        {event.capacity - event.currentAttendees!}
                      </span>{" "}
                      席
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            {/* 2️⃣ 申込者情報 */}
            <Card className="border-slate-200 shadow-md">
              <CardHeader className="border-b bg-slate-50">
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="h-5 w-5 text-blue-600" />
                  申込者情報
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-600">お名前</span>
                    <span className="font-bold text-slate-900">
                      {currentUser.name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-600">会員ID</span>
                    <span className="font-medium text-slate-900">
                      #{currentUser.id}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-600">会員区分</span>
                    <Badge className="bg-blue-600">
                      {currentUser.memberStatus}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 3️⃣ 申込方式選択 (NEW!) */}
            <Card className="border-slate-200 shadow-md">
              <CardHeader className="border-b bg-slate-50">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-600" />
                  申込方式を選択してください
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-3">
                  {/* Option 1: Solo */}
                  <button
                    onClick={() => {
                      setRegistrationMode("solo");
                      setSelectedSeats([]);
                    }}
                    className={cn(
                      "w-full p-5 rounded-xl border-2 transition-all text-left",
                      registrationMode === "solo"
                        ? "border-blue-500 bg-blue-50 shadow-md"
                        : "border-slate-200 hover:border-blue-300 hover:bg-blue-50/50",
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={cn(
                          "w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0",
                          registrationMode === "solo"
                            ? "bg-blue-600"
                            : "bg-slate-200",
                        )}
                      >
                        <User
                          className={cn(
                            "h-6 w-6",
                            registrationMode === "solo"
                              ? "text-white"
                              : "text-slate-400",
                          )}
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-slate-900 mb-1">
                          👤 個人申込
                        </h3>
                        <p className="text-sm text-slate-600">自分のみ参加</p>
                      </div>
                      {registrationMode === "solo" && (
                        <Check className="h-6 w-6 text-blue-600 flex-shrink-0" />
                      )}
                    </div>
                  </button>

                  {/* Option 2: Group */}
                  <button
                    onClick={() => {
                      setRegistrationMode("group");
                      setSelectedSeats([]);
                    }}
                    className={cn(
                      "w-full p-5 rounded-xl border-2 transition-all text-left",
                      registrationMode === "group"
                        ? "border-emerald-500 bg-emerald-50 shadow-md"
                        : "border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50",
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={cn(
                          "w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0",
                          registrationMode === "group"
                            ? "bg-emerald-600"
                            : "bg-slate-200",
                        )}
                      >
                        <Users
                          className={cn(
                            "h-6 w-6",
                            registrationMode === "group"
                              ? "text-white"
                              : "text-slate-400",
                          )}
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-slate-900 mb-1">
                          👥 グループ申込
                        </h3>
                        <p className="text-sm text-slate-600">
                          複数名で参加（代理登録）
                        </p>
                      </div>
                      {registrationMode === "group" && (
                        <Check className="h-6 w-6 text-emerald-600 flex-shrink-0" />
                      )}
                    </div>
                  </button>

                  {/* Option 3: Sub User */}
                  <button
                    onClick={() => {
                      setRegistrationMode("sub");
                      setSelectedSeats([]);
                    }}
                    className={cn(
                      "w-full p-5 rounded-xl border-2 transition-all text-left",
                      registrationMode === "sub"
                        ? "border-purple-500 bg-purple-50 shadow-md"
                        : "border-slate-200 hover:border-purple-300 hover:bg-purple-50/50",
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={cn(
                          "w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0",
                          registrationMode === "sub"
                            ? "bg-purple-600"
                            : "bg-slate-200",
                        )}
                      >
                        <Link2
                          className={cn(
                            "h-6 w-6",
                            registrationMode === "sub"
                              ? "text-white"
                              : "text-slate-400",
                          )}
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-slate-900 mb-1">
                          🔗 副登録あり
                        </h3>
                        <p className="text-sm text-slate-600">
                          既存の共同利用者を選択
                        </p>
                      </div>
                      {registrationMode === "sub" && (
                        <Check className="h-6 w-6 text-purple-600 flex-shrink-0" />
                      )}
                    </div>
                  </button>
                </div>
              </CardContent>
            </Card>

            {/* 4️⃣ Conditional Content Based on Mode */}
            {/* GROUP REGISTRATION */}
            {registrationMode === "group" && (
              <Card className="border-emerald-200 shadow-md bg-emerald-50/30">
                <CardHeader className="border-b bg-emerald-50">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Users className="h-5 w-5 text-emerald-600" />
                    グループ情報
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  {/* ① 申込タイプ（どのように購入しますか？） */}
                  <div className="space-y-3">
                    <Label className="text-sm font-bold text-slate-900 block">
                      申込タイプ（どのように購入しますか？）
                    </Label>
                    <RadioGroup
                      value={groupPurchaseType}
                      onValueChange={(v) =>
                        setGroupPurchaseType(v as "gift" | "proxy")
                      }
                      className="space-y-3"
                    >
                      <Label
                        htmlFor="purchase-gift"
                        className={cn(
                          "flex items-start gap-3 rounded-xl border-2 p-4 cursor-pointer transition-all",
                          groupPurchaseType === "gift"
                            ? "border-emerald-500 bg-white shadow-sm"
                            : "border-slate-200 hover:border-slate-300 bg-white",
                        )}
                      >
                        <RadioGroupItem
                          value="gift"
                          id="purchase-gift"
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <p className="font-bold text-slate-900">
                            ギフトとして申し込む
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            相手にプレゼントとしてチケットを贈ります
                          </p>
                        </div>
                      </Label>

                      <Label
                        htmlFor="purchase-proxy"
                        className={cn(
                          "flex items-start gap-3 rounded-xl border-2 p-4 cursor-pointer transition-all",
                          groupPurchaseType === "proxy"
                            ? "border-emerald-500 bg-white shadow-sm"
                            : "border-slate-200 hover:border-slate-300 bg-white",
                        )}
                      >
                        <RadioGroupItem
                          value="proxy"
                          id="purchase-proxy"
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <p className="font-bold text-slate-900">
                            {" "}
                            代理で申し込む
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            友人・同僚の代わりにチケットを購入します
                          </p>
                        </div>
                      </Label>
                    </RadioGroup>
                  </div>
                  {/* ② Conditional section - moved payment division to global section below */}

                  {/* Group Size Selector */}
                  <div>
                    <Label className="text-sm font-bold text-slate-900 mb-3 block">
                      参加人数
                    </Label>
                    <div className="flex items-center gap-4">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleGroupSizeChange(-1)}
                        disabled={groupSize <= 2}
                        className="h-12 w-12"
                      >
                        <Minus className="h-5 w-5" />
                      </Button>
                      <div className="flex-1 text-center">
                        <div className="text-4xl font-bold text-emerald-900">
                          {groupSize}
                        </div>
                        <div className="text-xs text-slate-600 mt-1">名</div>
                      </div>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleGroupSizeChange(1)}
                        disabled={groupSize >= 10}
                        className="h-12 w-12"
                      >
                        <Plus className="h-5 w-5" />
                      </Button>
                    </div>
                    <p className="text-xs text-center text-slate-500 mt-2">
                      最小2名 〜 最大10名
                    </p>
                  </div>

                  <Separator />

                  {/* Group Members */}
                  <div className="space-y-4">
                    <Label className="text-sm font-bold text-slate-900 block">
                      参加者情報
                    </Label>

                    {/* Applicant */}
                    <div className="p-4 bg-white rounded-lg border-2 border-emerald-300">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className="bg-emerald-600">申込者</Badge>
                        {isGiftPurchase && (
                          <Badge
                            variant="outline"
                            className="border-amber-200 bg-amber-50 text-amber-800"
                          >
                            🎁 ギフト対象
                          </Badge>
                        )}
                        {isSeparatePayment && (
                          <Badge
                            variant="outline"
                            className="border-slate-200 bg-slate-50 text-slate-700"
                          >
                            💳 個別決済
                          </Badge>
                        )}
                        <span className="font-bold text-slate-900">
                          {currentUser.name}
                        </span>
                        <Check className="h-4 w-4 text-emerald-600 ml-auto" />
                      </div>
                      <p className="text-xs text-slate-500">
                        あなた（参加者1）
                      </p>
                    </div>

                    {/* Additional Members – per-invitee message card */}
                    {groupMembers.map((member, index) => {
                      const emailError = validationErrors.find(
                        (e) => e.field === "email" && e.index === index,
                      )?.message;
                      const participant: import("@/lib/group-message-card-types").ParticipantWithMessage =
                        {
                          participant_id: member.participant_id ?? `p-${index}`,
                          email: member.email,
                          name: member.name,
                          message_mode: member.message_mode ?? "template",
                          template_id: member.template_id ?? null,
                          message_content: member.message_content ?? "",
                        };
                      return (
                        <ParticipantCard
                          key={participant.participant_id}
                          participant={participant}
                          index={index}
                          onChange={(patch) =>
                            updateGroupMemberPatch(index, patch)
                          }
                          eventTitle={event?.title ?? ""}
                          emailError={emailError}
                          defaultExpanded={index === 0}
                        />
                      );
                    })}
                  </div>

                  {/* Distribution Notice */}
                  <Alert className="border-blue-200 bg-blue-50">
                    <Mail className="h-4 w-4 text-blue-600" />
                    <AlertDescription className="text-sm text-blue-800">
                      <strong>チケット配布について</strong>
                      <ul className="mt-2 space-y-1 text-xs">
                        <li>• メール送信でチケットを配布します</li>
                        <li>• 未登録の場合、会員登録後に付与されます</li>
                        <li>
                          • 購入後、未配布チケットはマイページから管理できます
                        </li>
                      </ul>
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            )}

            {/* SUB USER REGISTRATION */}
            {registrationMode === "sub" && (
              <Card className="border-purple-200 shadow-md bg-purple-50/30">
                <CardHeader className="border-b bg-purple-50">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <UserPlus className="h-5 w-5 text-purple-600" />
                    共同利用者選択
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  {mockSubUsers.length > 0 ? (
                    <>
                      <div>
                        <Label className="text-sm font-bold text-slate-900 mb-2 block">
                          共同利用者を選択してください
                        </Label>
                        <Select
                          value={selectedSubUser}
                          onValueChange={setSelectedSubUser}
                        >
                          <SelectTrigger className="h-12">
                            <SelectValue placeholder="選択してください" />
                          </SelectTrigger>
                          <SelectContent>
                            {mockSubUsers.map((subUser) => (
                              <SelectItem key={subUser.id} value={subUser.id}>
                                <div className="flex items-center gap-2">
                                  <User className="h-4 w-4 text-purple-600" />
                                  <span className="font-medium">
                                    {subUser.name}
                                  </span>
                                  <span className="text-xs text-slate-500">
                                    ({subUser.email})
                                  </span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {selectedSubUser && (
                        <div className="p-4 bg-white rounded-lg border-2 border-purple-300">
                          <div className="flex items-center justify-between mb-2">
                            <Badge className="bg-purple-600">選択中</Badge>
                            <Check className="h-5 w-5 text-purple-600" />
                          </div>
                          <p className="font-bold text-slate-900">
                            {
                              mockSubUsers.find((u) => u.id === selectedSubUser)
                                ?.name
                            }
                          </p>
                          <p className="text-sm text-slate-600">
                            {
                              mockSubUsers.find((u) => u.id === selectedSubUser)
                                ?.email
                            }
                          </p>
                        </div>
                      )}
                    </>
                  ) : (
                    <Alert className="border-amber-200 bg-amber-50">
                      <Info className="h-4 w-4 text-amber-600" />
                      <AlertDescription className="text-sm text-amber-800">
                        <p className="font-bold mb-2">
                          共同利用者が登録されていません
                        </p>
                        <Link
                          href="/mypage/joint-users"
                          className="text-blue-600 hover:underline font-medium"
                        >
                          → 共同利用者登録へ
                        </Link>
                      </AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>
            )}

            {/* 4.5 決済区分 (Payment Timing) */}
            <Card className="border-slate-200 shadow-md">
              <CardHeader className="border-b bg-slate-50">
                <CardTitle className="text-lg flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-blue-600" />
                  決済区分
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <RadioGroup
                  value={paymentTiming}
                  onValueChange={(v) =>
                    setPaymentTiming(v as "now" | "separate" | "later")
                  }
                  className="space-y-3"
                >
                  {registrationMode === "group" ||
                  registrationMode === "sub" ? (
                    <>
                      <Label
                        htmlFor="pay-together"
                        className={cn(
                          "flex items-start gap-3 rounded-xl border-2 p-4 cursor-pointer transition-all",
                          paymentTiming === "now"
                            ? "border-emerald-500 bg-emerald-50/30"
                            : "border-slate-200 hover:border-slate-300",
                        )}
                      >
                        <RadioGroupItem
                          value="now"
                          id="pay-together"
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <p className="font-bold text-slate-900">
                            一緒に支払う
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            （代表者がまとめて今すぐ支払う）
                          </p>
                        </div>
                      </Label>
                      <Label
                        htmlFor="pay-separate"
                        className={cn(
                          "flex items-start gap-3 rounded-xl border-2 p-4 cursor-pointer transition-all",
                          paymentTiming === "separate"
                            ? "border-emerald-500 bg-emerald-50/30"
                            : "border-slate-200 hover:border-slate-300",
                        )}
                      >
                        <RadioGroupItem
                          value="separate"
                          id="pay-separate"
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <p className="font-bold text-slate-900">
                            別々に支払う
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            （参加者ごとに自分で後で支払う）
                          </p>
                        </div>
                      </Label>
                      <Label
                        htmlFor="pay-later"
                        className={cn(
                          "flex items-start gap-3 rounded-xl border-2 p-4 cursor-pointer transition-all",
                          paymentTiming === "later"
                            ? "border-emerald-500 bg-emerald-50/30"
                            : "border-slate-200 hover:border-slate-300",
                        )}
                      >
                        <RadioGroupItem
                          value="later"
                          id="pay-later"
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <p className="font-bold text-slate-900">後で支払い</p>
                          <p className="text-xs text-slate-500 mt-1">
                            （代表者がまとめて後で支払う）
                          </p>
                        </div>
                      </Label>
                    </>
                  ) : (
                    <>
                      <Label
                        htmlFor="pay-now-simple"
                        className={cn(
                          "flex items-start gap-3 rounded-xl border-2 p-4 cursor-pointer transition-all",
                          paymentTiming === "now"
                            ? "border-blue-500 bg-blue-50"
                            : "border-slate-200 hover:border-blue-300",
                        )}
                      >
                        <RadioGroupItem
                          value="now"
                          id="pay-now-simple"
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <p className="font-bold text-slate-900">
                            今すぐ支払う
                          </p>
                        </div>
                      </Label>
                      <Label
                        htmlFor="pay-later-simple"
                        className={cn(
                          "flex items-start gap-3 rounded-xl border-2 p-4 cursor-pointer transition-all",
                          paymentTiming === "later"
                            ? "border-blue-500 bg-blue-50"
                            : "border-slate-200 hover:border-blue-300",
                        )}
                      >
                        <RadioGroupItem
                          value="later"
                          id="pay-later-simple"
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <p className="font-bold text-slate-900">後で支払い</p>
                        </div>
                      </Label>
                    </>
                  )}
                </RadioGroup>
              </CardContent>
            </Card>

            {/* 5️⃣ Seat Selection (for offline events) */}
            {isOffline && event.venue && (
              <Card className="border-slate-200 shadow-md">
                <CardHeader className="border-b bg-slate-50">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-blue-600" />
                      座席選択
                    </CardTitle>
                    <Badge
                      variant="outline"
                      className={cn(
                        "font-bold",
                        selectedSeats.length === requiredSeats
                          ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                          : "",
                      )}
                    >
                      {selectedSeats.length} / {requiredSeats} 選択済み
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  {/* Info Banner */}
                  <Alert className="border-blue-200 bg-blue-50">
                    <Info className="h-4 w-4 text-blue-600" />
                    <AlertDescription className="text-sm text-blue-900">
                      <p className="font-semibold mb-1">座席選択について</p>
                      <ul className="space-y-1 text-blue-800 text-xs">
                        <li>• {requiredSeats}席を選択してください</li>
                        <li>
                          • 会場マップからゾーンをクリックして座席を選択できます
                        </li>
                        <li>• 選択した座席は青色で表示されます</li>
                      </ul>
                    </AlertDescription>
                  </Alert>

                  {/* Venue Map Overview */}
                  <div>
                    <h3 className="text-base font-bold text-slate-900 mb-3">
                      会場レイアウト - {event.venue.name}
                    </h3>

                    <div
                      className="relative w-full bg-slate-100 rounded-xl overflow-hidden mb-4"
                      style={{ paddingBottom: "75%" }}
                    >
                      {/* Background */}
                      <div className="absolute inset-0 bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center">
                        <div className="text-slate-400 text-sm font-medium">
                          会場レイアウト
                        </div>
                      </div>

                      {/* Stage/Screen Area */}
                      <div className="absolute top-[5%] left-[20%] right-[20%] h-[10%] bg-slate-800 flex items-center justify-center rounded-lg shadow-lg z-10">
                        <span className="text-white text-xs sm:text-sm font-bold">
                          ステージ / スクリーン
                        </span>
                      </div>

                      {/* Zone Overlays */}
                      {event.venue.zones.map((zone) => {
                        if (!zone.mapPosition) return null;
                        const isSelected = selectedZone === zone.id;
                        const availableSeats = zone.seats.filter(
                          (s) => s.status === "available",
                        ).length;
                        const totalSeats = zone.rows * zone.cols;
                        const hasSelectedSeatsInZone = selectedSeats.some(
                          (s) => s.zone === zone.id,
                        );

                        return (
                          <button
                            key={zone.id}
                            onClick={() => setSelectedZone(zone.id)}
                            className={cn(
                              "absolute border-2 rounded-lg transition-all duration-300 group cursor-pointer flex flex-col items-center justify-center",
                              isSelected
                                ? "border-blue-600 bg-blue-500/80 shadow-xl z-20 scale-105"
                                : hasSelectedSeatsInZone
                                  ? "border-emerald-500 bg-emerald-400/60 hover:border-emerald-600 hover:scale-105"
                                  : "border-slate-400 bg-white/80 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg hover:scale-105",
                            )}
                            style={{
                              left: `${zone.mapPosition.x}%`,
                              top: `${zone.mapPosition.y}%`,
                              width: `${zone.mapPosition.width}%`,
                              height: `${zone.mapPosition.height}%`,
                            }}
                          >
                            <span
                              className={cn(
                                "font-bold text-xs sm:text-base mb-1 transition-colors",
                                isSelected
                                  ? "text-white"
                                  : hasSelectedSeatsInZone
                                    ? "text-emerald-900"
                                    : "text-slate-800",
                              )}
                            >
                              {zone.name}
                            </span>
                            <div className="flex flex-col items-center gap-0.5">
                              <span
                                className={cn(
                                  "text-[10px] sm:text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap",
                                  isSelected
                                    ? "bg-white/20 text-white"
                                    : hasSelectedSeatsInZone
                                      ? "bg-emerald-600 text-white"
                                      : "bg-slate-100/80 text-slate-600 group-hover:bg-blue-100 group-hover:text-blue-700",
                                )}
                              >
                                残 {availableSeats}席
                              </span>
                            </div>
                          </button>
                        );
                      })}

                      {/* Entrance markers */}
                      <div className="absolute bottom-[5%] left-[10%] bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md z-10">
                        入口A
                      </div>
                      <div className="absolute bottom-[5%] right-[10%] bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md z-10">
                        入口B
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 text-center">
                      ゾーンをクリックして座席を選択してください
                    </p>
                  </div>

                  {/* Detailed Seat Selection */}
                  {selectedZone &&
                    event.venue.zones
                      .filter((z) => z.id === selectedZone)
                      .map((zone) => (
                        <div
                          key={zone.id}
                          className="p-5 bg-blue-50 rounded-xl border-2 border-blue-200 animate-in fade-in duration-300"
                        >
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
                              <MapPin className="h-5 w-5 text-blue-600" />
                              {zone.name} - 座席選択
                            </h4>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedZone(null)}
                              className="text-slate-500 hover:text-slate-700 h-8 w-8 p-0"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>

                          {/* Scrollable Seat Grid */}
                          <div className="bg-white rounded-lg p-4 border border-slate-200 overflow-auto max-h-[400px]">
                            <div className="inline-block min-w-full">
                              <div
                                className="grid gap-2"
                                style={{
                                  gridTemplateColumns: `auto repeat(${zone.cols}, minmax(40px, 1fr))`,
                                }}
                              >
                                {/* Header Row: Column Numbers */}
                                <div className="sticky top-0 z-10 bg-white p-2"></div>
                                {Array.from({ length: zone.cols }).map(
                                  (_, colIdx) => (
                                    <div
                                      key={`col-header-${colIdx}`}
                                      className="sticky top-0 z-10 bg-white flex items-center justify-center font-bold text-slate-500 text-sm py-2 border-b border-slate-100"
                                    >
                                      {colIdx + 1}
                                    </div>
                                  ),
                                )}

                                {/* Rows */}
                                {Array.from({ length: zone.rows }).map(
                                  (_, rowIdx) => {
                                    const rowNum = rowIdx + 1;
                                    const rowLetter = String.fromCharCode(
                                      64 + rowNum,
                                    );

                                    return (
                                      <React.Fragment key={`row-${rowNum}`}>
                                        {/* Row Label */}
                                        <div className="sticky left-0 z-10 bg-white flex items-center justify-center font-bold text-slate-600 text-sm w-8 border-r border-slate-100">
                                          {rowLetter}
                                        </div>

                                        {/* Seats */}
                                        {Array.from({ length: zone.cols }).map(
                                          (_, colIdx) => {
                                            const colNum = colIdx + 1;
                                            const seat = zone.seats.find(
                                              (s) =>
                                                s.row === rowNum &&
                                                s.col === colNum,
                                            );

                                            if (!seat)
                                              return (
                                                <div
                                                  key={`empty-${rowNum}-${colNum}`}
                                                  className="bg-slate-50 rounded-md"
                                                />
                                              );

                                            const isSelected =
                                              selectedSeats.some(
                                                (s) =>
                                                  s.row === seat.row &&
                                                  s.seatNumber ===
                                                    seat.seatNumber,
                                              );

                                            return (
                                              <button
                                                key={`${rowLetter}-${colNum}`}
                                                onClick={() =>
                                                  handleSeatClick(seat)
                                                }
                                                disabled={
                                                  seat.status !== "available"
                                                }
                                                className={cn(
                                                  "aspect-square rounded-md text-xs font-bold transition-all duration-200 flex items-center justify-center relative shadow-sm",
                                                  seat.status === "available" &&
                                                    !isSelected &&
                                                    "bg-white text-slate-700 border border-slate-300 hover:border-blue-400 hover:bg-blue-50 hover:shadow-md hover:scale-105 cursor-pointer",
                                                  isSelected &&
                                                    "bg-blue-600 text-white border-2 border-blue-700 scale-105 shadow-md z-10",
                                                  seat.status === "reserved" &&
                                                    "bg-slate-100 text-slate-300 border border-slate-200 cursor-not-allowed",
                                                )}
                                                title={`${rowLetter}-${colNum}`}
                                              >
                                                {isSelected && (
                                                  <Check className="w-5 h-5 absolute" />
                                                )}
                                                {!isSelected && seat.col}
                                              </button>
                                            );
                                          },
                                        )}
                                      </React.Fragment>
                                    );
                                  },
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Legend */}
                          <div className="mt-4 flex flex-wrap gap-6 text-xs border-t border-blue-200 pt-4">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded bg-white border border-slate-300 shadow-sm"></div>
                              <span className="text-slate-600 font-medium">
                                選択可能
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded bg-blue-600 border-2 border-blue-700 flex items-center justify-center shadow-sm">
                                <Check className="w-4 h-4 text-white" />
                              </div>
                              <span className="text-slate-600 font-medium">
                                選択中
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded bg-slate-100 border border-slate-200"></div>
                              <span className="text-slate-400 font-medium">
                                予約済み / 不可
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}

                  {/* Selected Seats Summary */}
                  {selectedSeats.length > 0 && (
                    <div className="p-4 bg-emerald-50 rounded-lg border-2 border-emerald-200">
                      <p className="text-sm font-bold text-emerald-900 mb-3 flex items-center gap-2">
                        <Check className="h-4 w-4" />
                        選択した座席
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {selectedSeats.map((seat, idx) => (
                          <div
                            key={seat.id}
                            className="flex items-center gap-2 px-3 py-2 bg-white rounded-lg border-2 border-emerald-300"
                          >
                            <div className="w-6 h-6 bg-emerald-100 text-emerald-700 rounded flex items-center justify-center font-bold text-xs">
                              {idx + 1}
                            </div>
                            <span className="text-sm font-bold text-slate-900">
                              {seat.seatNumber}
                            </span>
                            <button
                              onClick={() => handleSeatClick(seat)}
                              className="ml-1 text-slate-400 hover:text-red-500 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* 6️⃣ Coupon Code（カートから編集の場合は非表示） */}
            {!fromCart && (
              <Card className="border-slate-200 shadow-md">
                <CardHeader className="border-b bg-slate-50">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Tag className="h-5 w-5 text-blue-600" />
                    クーポンコード
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="flex gap-2">
                    <Input
                      placeholder="クーポンコードを入力"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="h-11"
                    />
                    <Button variant="outline" className="h-11 px-6">
                      適用
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 7️⃣ Payment Method（カートから編集の場合はチェックアウトで行うため非表示） */}
            {!fromCart && paymentTiming === "now" && (
              <Card className="border-slate-200 shadow-md">
                <CardHeader className="border-b bg-slate-50">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-blue-600" />
                    支払い方法
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <RadioGroup
                    value={paymentMethod}
                    onValueChange={setPaymentMethod}
                  >
                    <div className="space-y-3">
                      {/* Credit Card Option */}
                      <div
                        className={cn(
                          "flex items-center space-x-3 p-4 border-2 rounded-lg cursor-pointer transition-all",
                          paymentMethod === "credit"
                            ? "border-blue-500 bg-blue-50"
                            : "border-slate-200 hover:border-blue-300",
                        )}
                      >
                        <RadioGroupItem value="credit" id="credit" />
                        <Label
                          htmlFor="credit"
                          className="flex-1 cursor-pointer font-medium text-slate-900"
                        >
                          クレジットカード
                        </Label>
                      </div>

                      {/* Bank Transfer Option */}
                      <div
                        className={cn(
                          "flex items-center space-x-3 p-4 border-2 rounded-lg cursor-pointer transition-all",
                          paymentMethod === "bank"
                            ? "border-blue-500 bg-blue-50"
                            : "border-slate-200 hover:border-blue-300",
                        )}
                      >
                        <RadioGroupItem value="bank" id="bank" />
                        <Label
                          htmlFor="bank"
                          className="flex-1 cursor-pointer font-medium text-slate-900"
                        >
                          銀行振込
                        </Label>
                      </div>
                    </div>
                  </RadioGroup>

                  {/* Credit Card Form */}
                  {paymentMethod === "credit" && (
                    <div className="mt-6 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                      {/* Card Number */}
                      <div>
                        <Label
                          htmlFor="cardNumber"
                          className="text-sm font-semibold text-slate-700 mb-2 block"
                        >
                          カード番号 <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="cardNumber"
                          type="text"
                          placeholder="1234 5678 9012 3456"
                          value={cardNumber}
                          onChange={(e) => {
                            // Format card number with spaces
                            const value = e.target.value
                              .replace(/\s/g, "")
                              .replace(/(\d{4})/g, "$1 ")
                              .trim();
                            setCardNumber(value);
                            // Clear error when user starts typing
                            if (
                              validationErrors.some(
                                (e) => e.field === "cardNumber",
                              )
                            ) {
                              setValidationErrors((prev) =>
                                prev.filter((e) => e.field !== "cardNumber"),
                              );
                            }
                          }}
                          maxLength={19}
                          className={cn(
                            "h-12 text-base",
                            validationErrors.some(
                              (e) => e.field === "cardNumber",
                            ) && "border-red-500 focus-visible:ring-red-500",
                          )}
                        />
                        {validationErrors.find(
                          (e) => e.field === "cardNumber",
                        ) && (
                          <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            {
                              validationErrors.find(
                                (e) => e.field === "cardNumber",
                              )?.message
                            }
                          </p>
                        )}
                      </div>

                      {/* Expiry & CVV */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label
                            htmlFor="cardExpiry"
                            className="text-sm font-semibold text-slate-700 mb-2 block"
                          >
                            有効期限 <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id="cardExpiry"
                            type="text"
                            placeholder="MM/YY"
                            value={cardExpiry}
                            onChange={(e) => {
                              // Format as MM/YY
                              let value = e.target.value.replace(/\D/g, "");
                              if (value.length >= 2) {
                                value =
                                  value.slice(0, 2) + "/" + value.slice(2, 4);
                              }
                              setCardExpiry(value);
                              if (
                                validationErrors.some(
                                  (e) => e.field === "cardExpiry",
                                )
                              ) {
                                setValidationErrors((prev) =>
                                  prev.filter((e) => e.field !== "cardExpiry"),
                                );
                              }
                            }}
                            maxLength={5}
                            className={cn(
                              "h-12 text-base",
                              validationErrors.some(
                                (e) => e.field === "cardExpiry",
                              ) && "border-red-500 focus-visible:ring-red-500",
                            )}
                          />
                          {validationErrors.find(
                            (e) => e.field === "cardExpiry",
                          ) && (
                            <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                              <AlertCircle className="h-3 w-3" />
                              {
                                validationErrors.find(
                                  (e) => e.field === "cardExpiry",
                                )?.message
                              }
                            </p>
                          )}
                        </div>
                        <div>
                          <Label
                            htmlFor="cardCVV"
                            className="text-sm font-semibold text-slate-700 mb-2 block"
                          >
                            CVV <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id="cardCVV"
                            type="text"
                            placeholder="123"
                            value={cardCVV}
                            onChange={(e) => {
                              const value = e.target.value.replace(/\D/g, "");
                              setCardCVV(value);
                              if (
                                validationErrors.some(
                                  (e) => e.field === "cardCVV",
                                )
                              ) {
                                setValidationErrors((prev) =>
                                  prev.filter((e) => e.field !== "cardCVV"),
                                );
                              }
                            }}
                            maxLength={4}
                            className={cn(
                              "h-12 text-base",
                              validationErrors.some(
                                (e) => e.field === "cardCVV",
                              ) && "border-red-500 focus-visible:ring-red-500",
                            )}
                          />
                          {validationErrors.find(
                            (e) => e.field === "cardCVV",
                          ) && (
                            <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                              <AlertCircle className="h-3 w-3" />
                              {
                                validationErrors.find(
                                  (e) => e.field === "cardCVV",
                                )?.message
                              }
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Card Holder Name */}
                      <div>
                        <Label
                          htmlFor="cardName"
                          className="text-sm font-semibold text-slate-700 mb-2 block"
                        >
                          カード名義 <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="cardName"
                          type="text"
                          placeholder="TARO YAMADA"
                          value={cardName}
                          onChange={(e) => {
                            setCardName(e.target.value.toUpperCase());
                            if (
                              validationErrors.some(
                                (e) => e.field === "cardName",
                              )
                            ) {
                              setValidationErrors((prev) =>
                                prev.filter((e) => e.field !== "cardName"),
                              );
                            }
                          }}
                          className={cn(
                            "h-12 text-base",
                            validationErrors.some(
                              (e) => e.field === "cardName",
                            ) && "border-red-500 focus-visible:ring-red-500",
                          )}
                        />
                        {validationErrors.find(
                          (e) => e.field === "cardName",
                        ) && (
                          <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            {
                              validationErrors.find(
                                (e) => e.field === "cardName",
                              )?.message
                            }
                          </p>
                        )}
                      </div>

                      {/* Security Notice */}
                      <div className="flex items-start gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200">
                        <Info className="h-4 w-4 text-slate-500 flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-slate-600 leading-relaxed">
                          お支払い情報は暗号化されて安全に送信されます。カード情報は保存されません。
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Bank Transfer Info */}
                  {paymentMethod === "bank" && (
                    <Alert className="border-blue-200 bg-blue-50 animate-in fade-in slide-in-from-top-2 duration-300">
                      <Info className="h-4 w-4 text-blue-600" />
                      <AlertDescription className="text-sm text-blue-800">
                        <p className="font-semibold mb-2">
                          銀行振込をご選択の場合
                        </p>
                        <ul className="space-y-1 text-xs">
                          <li>
                            • 申込完了後、振込先口座情報をメールでお送りします
                          </li>
                          <li>
                            • お振込み確認後、参加確定のご連絡を差し上げます
                          </li>
                          <li>• 振込手数料はお客様負担となります</li>
                        </ul>
                      </AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* RIGHT COLUMN: ヘッダー (Order Summary) - Sticky */}
          <div className="lg:sticky lg:top-24 h-fit">
            <Card className="border-slate-200 shadow-xl">
              <CardHeader className="border-b bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                <CardTitle className="text-lg">申込内容確認</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                {/* Event Info */}
                <div>
                  <p className="text-xs text-slate-500 mb-1">イベント</p>
                  <p className="font-bold text-slate-900 leading-tight">
                    {event.title}
                  </p>
                </div>

                <Separator />

                {/* Participants */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-slate-600">参加人数</span>
                    <span className="font-bold text-xl text-blue-900">
                      {participantsCount}名
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">1名あたり</span>
                    <span className="font-medium text-slate-900">
                      ¥{priceInfo.price.toLocaleString()}
                    </span>
                  </div>
                </div>

                <Separator />

                {/* Price Breakdown */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">小計</span>
                    <span className="font-medium text-slate-900">
                      ¥{subtotal.toLocaleString()}
                    </span>
                  </div>
                  {discount > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-green-600">割引</span>
                      <span className="font-medium text-green-600">
                        -¥{discount.toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>

                <Separator className="border-slate-300" />

                {/* Total */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-slate-900">合計金額</span>
                    <span className="text-3xl font-bold text-blue-900">
                      ¥{total.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-right text-slate-500">（税込）</p>
                </div>

                {/* Submit Button */}
                <Button
                  onClick={fromCart ? handleSaveAndBackToCart : handleConfirm}
                  disabled={(isOffline && !canProceed) || isValidating}
                  className={cn(
                    "w-full h-14 text-base font-bold shadow-lg",
                    canProceed || !isOffline
                      ? "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                      : "bg-slate-300 cursor-not-allowed",
                  )}
                >
                  {fromCart ? (
                    "変更を保存してカートに戻る"
                  ) : isValidating ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      確認中...
                    </div>
                  ) : (
                    "申し込みを確定する"
                  )}
                </Button>

                {/* Info */}
                <div className="text-xs text-slate-500 space-y-1">
                  {fromCart && (
                    <p className="text-blue-600 font-medium">
                      ※ 支払い方法はカートのチェックアウト画面で選択します
                    </p>
                  )}
                  <p>✓ キャンセルポリシー適用</p>
                  <p>✓ 確認メール送信</p>
                  {event.type.includes("オンライン") && <p>✓ Zoom URL送付</p>}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Non-Member Warning Dialog */}
      <Dialog open={showNonMemberDialog} onOpenChange={setShowNonMemberDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-amber-700">
              <AlertCircle className="h-5 w-5" />
              ⚠️ まだ会員登録されていない参加者がいます
            </DialogTitle>
            <DialogDescription className="text-sm text-slate-600 pt-2">
              以下のメールアドレスは未登録です：
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            <div className="space-y-2 mb-4">
              {nonMemberEmails.map((email, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 p-3 bg-amber-50 rounded-lg border border-amber-200"
                >
                  <Mail className="h-4 w-4 text-amber-600 flex-shrink-0" />
                  <span className="text-sm font-medium text-amber-900">
                    {email}
                  </span>
                </div>
              ))}
            </div>

            <Alert className="border-blue-200 bg-blue-50">
              <Info className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-xs text-blue-800">
                <ul className="space-y-1">
                  <li>・会員登録後にチケットを受け取れます</li>
                  <li>・登録は1分で完了します</li>
                  <li>・チケット受取には会員登録が必要です</li>
                </ul>
              </AlertDescription>
            </Alert>
          </div>

          <DialogFooter className="flex-col gap-2 sm:gap-2">
            <Button
              onClick={() => {
                toast({
                  title: "招待メールを送信しました",
                  description: "会員登録後にチケットを受け取れます",
                });
                setShowNonMemberDialog(false);
                proceedToCompletion(memberCheckResults);
              }}
              className="w-full bg-emerald-600 hover:bg-emerald-700"
            >
              🟢 招待メールを送って会員登録へ進む
            </Button>
            <Button
              variant="outline"
              onClick={handleProceedWithNonMembers}
              className="w-full"
            >
              このまま申し込む
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
