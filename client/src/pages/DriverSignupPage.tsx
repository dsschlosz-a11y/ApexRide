import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, ArrowRight, Upload, CheckCircle2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiRequest } from "@/lib/queryClient";

type Step = 1 | 2 | 3 | 4;

export default function DriverSignupPage() {
  const [, setLocation] = useLocation();
  const { register, setDriverProfile } = useAuth();
  const { toast } = useToast();

  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [accountData, setAccountData] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
    phone: "",
  });

  const [vehicleData, setVehicleData] = useState({
    vehicleType: "ApexGo" as "ApexEconomy" | "ApexGo" | "ApexComfort" | "ApexXL" | "ApexPremium",
    vehicleMake: "",
    vehicleModel: "",
    vehicleYear: "",
    licensePlate: "",
  });

  const [documents, setDocuments] = useState({
    driversLicense: "",
    vehicleRegistration: "",
    vehicleInsurance: "",
    operatingPermit: "",
    dekraRoadworthy: "",
  });

  const [uploadedFiles, setUploadedFiles] = useState({
    driversLicense: false,
    vehicleRegistration: false,
    vehicleInsurance: false,
    operatingPermit: false,
    dekraRoadworthy: false,
  });

  const [bankingData, setBankingData] = useState({
    bankName: "",
    accountHolderName: "",
    accountNumber: "",
    accountType: "savings" as "savings" | "cheque",
    branchCode: "",
  });

  const handleFileUpload = (field: keyof typeof documents, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setDocuments({ ...documents, [field]: result });
      setUploadedFiles({ ...uploadedFiles, [field]: true });
    };
    reader.readAsDataURL(file);
  };

  const handleNextStep = () => {
    if (currentStep < 4) {
      setCurrentStep((currentStep + 1) as Step);
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep((currentStep - 1) as Step);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);

    try {
      const user = await register({
        ...accountData,
        role: "driver",
      });

      const response = await apiRequest("POST", "/api/drivers", {
        userId: user.id,
        ...vehicleData,
        ...documents,
        ...bankingData,
        status: "pending",
        isOnline: false,
      });

      const driver = await response.json();
      setDriverProfile(driver);

      toast({
        title: "Application submitted successfully",
        description: "Your driver application is pending approval",
      });
      setLocation("/driver");
    } catch (error) {
      toast({
        title: "Registration failed",
        description: "Please try again or contact support",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isStep1Valid = accountData.name && accountData.email && accountData.username && accountData.password && accountData.phone;
  const isStep2Valid = vehicleData.vehicleMake && vehicleData.vehicleModel && vehicleData.vehicleYear && vehicleData.licensePlate;
  const isStep3Valid = uploadedFiles.driversLicense && uploadedFiles.vehicleRegistration && uploadedFiles.vehicleInsurance && uploadedFiles.operatingPermit && uploadedFiles.dekraRoadworthy;
  const isStep4Valid = bankingData.bankName && bankingData.accountHolderName && bankingData.accountNumber && bankingData.branchCode;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl p-6">
        <div className="flex items-center gap-2 mb-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation("/driver")}
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Become a Driver</h1>
            <p className="text-sm text-muted-foreground">
              Step {currentStep} of 4: {currentStep === 1 ? "Account Information" : currentStep === 2 ? "Vehicle Details" : currentStep === 3 ? "Documents" : "Banking Details"}
            </p>
          </div>
        </div>

        <div className="flex gap-2 mb-6">
          {[1, 2, 3, 4].map((step) => (
            <div
              key={step}
              className={`flex-1 h-2 rounded-full ${
                step <= currentStep ? "bg-primary" : "bg-muted"
              }`}
              data-testid={`progress-step-${step}`}
            />
          ))}
        </div>

        {currentStep === 1 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={accountData.name}
                onChange={(e) =>
                  setAccountData({ ...accountData, name: e.target.value })
                }
                required
                data-testid="input-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={accountData.email}
                onChange={(e) =>
                  setAccountData({ ...accountData, email: e.target.value })
                }
                required
                data-testid="input-email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={accountData.username}
                onChange={(e) =>
                  setAccountData({ ...accountData, username: e.target.value })
                }
                required
                data-testid="input-username"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+27..."
                value={accountData.phone}
                onChange={(e) =>
                  setAccountData({ ...accountData, phone: e.target.value })
                }
                required
                data-testid="input-phone"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={accountData.password}
                onChange={(e) =>
                  setAccountData({ ...accountData, password: e.target.value })
                }
                required
                data-testid="input-password"
              />
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="vehicleType">Vehicle Type</Label>
              <Select
                value={vehicleData.vehicleType}
                onValueChange={(value: "ApexEconomy" | "ApexGo" | "ApexComfort" | "ApexXL" | "ApexPremium") =>
                  setVehicleData({ ...vehicleData, vehicleType: value })
                }
              >
                <SelectTrigger id="vehicleType" data-testid="select-vehicle-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ApexEconomy">ApexEconomy (Budget-friendly)</SelectItem>
                  <SelectItem value="ApexGo">ApexGo (Sedan - 1-4 passengers)</SelectItem>
                  <SelectItem value="ApexComfort">ApexComfort (Comfortable ride)</SelectItem>
                  <SelectItem value="ApexXL">ApexXL (SUV - up to 6 passengers)</SelectItem>
                  <SelectItem value="ApexPremium">ApexPremium (Premium luxury)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="vehicleMake">Vehicle Make</Label>
              <Input
                id="vehicleMake"
                placeholder="e.g., Toyota, BMW, Mercedes"
                value={vehicleData.vehicleMake}
                onChange={(e) =>
                  setVehicleData({ ...vehicleData, vehicleMake: e.target.value })
                }
                required
                data-testid="input-vehicle-make"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="vehicleModel">Vehicle Model</Label>
              <Input
                id="vehicleModel"
                placeholder="e.g., Corolla, X5, E-Class"
                value={vehicleData.vehicleModel}
                onChange={(e) =>
                  setVehicleData({ ...vehicleData, vehicleModel: e.target.value })
                }
                required
                data-testid="input-vehicle-model"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="vehicleYear">Vehicle Year</Label>
              <Input
                id="vehicleYear"
                placeholder="e.g., 2020"
                value={vehicleData.vehicleYear}
                onChange={(e) =>
                  setVehicleData({ ...vehicleData, vehicleYear: e.target.value })
                }
                required
                data-testid="input-vehicle-year"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="licensePlate">License Plate</Label>
              <Input
                id="licensePlate"
                placeholder="e.g., CA 123 456"
                value={vehicleData.licensePlate}
                onChange={(e) =>
                  setVehicleData({ ...vehicleData, licensePlate: e.target.value })
                }
                required
                data-testid="input-license-plate"
              />
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="driversLicense">Driver's License</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="driversLicense"
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => handleFileUpload("driversLicense", e)}
                  data-testid="input-drivers-license"
                  className="flex-1"
                />
                {uploadedFiles.driversLicense && (
                  <CheckCircle2 className="h-5 w-5 text-green-600" data-testid="icon-license-uploaded" />
                )}
              </div>
              <p className="text-xs text-muted-foreground">Upload a clear photo or PDF of your driver's license</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="vehicleRegistration">Vehicle Registration</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="vehicleRegistration"
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => handleFileUpload("vehicleRegistration", e)}
                  data-testid="input-vehicle-registration"
                  className="flex-1"
                />
                {uploadedFiles.vehicleRegistration && (
                  <CheckCircle2 className="h-5 w-5 text-green-600" data-testid="icon-registration-uploaded" />
                )}
              </div>
              <p className="text-xs text-muted-foreground">Upload your vehicle registration document</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="vehicleInsurance">Vehicle Insurance</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="vehicleInsurance"
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => handleFileUpload("vehicleInsurance", e)}
                  data-testid="input-vehicle-insurance"
                  className="flex-1"
                />
                {uploadedFiles.vehicleInsurance && (
                  <CheckCircle2 className="h-5 w-5 text-green-600" data-testid="icon-insurance-uploaded" />
                )}
              </div>
              <p className="text-xs text-muted-foreground">Upload proof of vehicle insurance</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="operatingPermit">Operating Permit</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="operatingPermit"
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => handleFileUpload("operatingPermit", e)}
                  data-testid="input-operating-permit"
                  className="flex-1"
                />
                {uploadedFiles.operatingPermit && (
                  <CheckCircle2 className="h-5 w-5 text-green-600" data-testid="icon-permit-uploaded" />
                )}
              </div>
              <p className="text-xs text-muted-foreground">Upload your operating permit for e-hailing services</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="dekraRoadworthy">DEKRA Roadworthy Certificate</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="dekraRoadworthy"
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => handleFileUpload("dekraRoadworthy", e)}
                  data-testid="input-dekra-roadworthy"
                  className="flex-1"
                />
                {uploadedFiles.dekraRoadworthy && (
                  <CheckCircle2 className="h-5 w-5 text-green-600" data-testid="icon-dekra-uploaded" />
                )}
              </div>
              <p className="text-xs text-muted-foreground">Upload your DEKRA roadworthy certificate</p>
            </div>

            <Card className="p-4 bg-muted">
              <div className="flex gap-3">
                <Upload className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                <div className="text-sm text-muted-foreground">
                  <p className="font-semibold text-foreground mb-1">Document Requirements</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>All documents must be current and valid</li>
                    <li>Images should be clear and readable</li>
                    <li>Vehicle insurance must have comprehensive coverage</li>
                    <li>Operating permit must be valid for e-hailing services</li>
                    <li>DEKRA roadworthy certificate must be from an accredited center</li>
                  </ul>
                </div>
              </div>
            </Card>
          </div>
        )}

        {currentStep === 4 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="bankName">Bank Name</Label>
              <Select
                value={bankingData.bankName}
                onValueChange={(value) =>
                  setBankingData({ ...bankingData, bankName: value })
                }
              >
                <SelectTrigger id="bankName" data-testid="select-bank-name">
                  <SelectValue placeholder="Select your bank" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Standard Bank">Standard Bank</SelectItem>
                  <SelectItem value="ABSA">ABSA</SelectItem>
                  <SelectItem value="FNB">First National Bank (FNB)</SelectItem>
                  <SelectItem value="Nedbank">Nedbank</SelectItem>
                  <SelectItem value="Capitec">Capitec Bank</SelectItem>
                  <SelectItem value="Discovery Bank">Discovery Bank</SelectItem>
                  <SelectItem value="TymeBank">TymeBank</SelectItem>
                  <SelectItem value="African Bank">African Bank</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="accountHolderName">Account Holder Name</Label>
              <Input
                id="accountHolderName"
                placeholder="Full name as per bank account"
                value={bankingData.accountHolderName}
                onChange={(e) =>
                  setBankingData({ ...bankingData, accountHolderName: e.target.value })
                }
                required
                data-testid="input-account-holder"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="accountType">Account Type</Label>
              <Select
                value={bankingData.accountType}
                onValueChange={(value: "savings" | "cheque") =>
                  setBankingData({ ...bankingData, accountType: value })
                }
              >
                <SelectTrigger id="accountType" data-testid="select-account-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="savings">Savings Account</SelectItem>
                  <SelectItem value="cheque">Cheque/Current Account</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="accountNumber">Account Number</Label>
              <Input
                id="accountNumber"
                placeholder="Account number"
                value={bankingData.accountNumber}
                onChange={(e) =>
                  setBankingData({ ...bankingData, accountNumber: e.target.value })
                }
                required
                data-testid="input-account-number"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="branchCode">Branch Code</Label>
              <Input
                id="branchCode"
                placeholder="6-digit branch code"
                value={bankingData.branchCode}
                onChange={(e) =>
                  setBankingData({ ...bankingData, branchCode: e.target.value })
                }
                required
                data-testid="input-branch-code"
              />
              <p className="text-xs text-muted-foreground">
                Enter your bank branch code (usually 6 digits)
              </p>
            </div>

            <Card className="p-4 bg-muted">
              <div className="text-sm text-muted-foreground">
                <p className="font-semibold text-foreground mb-2">Banking Information</p>
                <p>Your banking details will be used for driver payouts. Ensure all information is accurate to avoid payment delays.</p>
              </div>
            </Card>
          </div>
        )}

        <div className="flex gap-3 mt-6">
          {currentStep > 1 && (
            <Button
              variant="outline"
              onClick={handlePreviousStep}
              data-testid="button-previous"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>
          )}

          {currentStep < 4 ? (
            <Button
              className="ml-auto"
              onClick={handleNextStep}
              disabled={
                (currentStep === 1 && !isStep1Valid) ||
                (currentStep === 2 && !isStep2Valid) ||
                (currentStep === 3 && !isStep3Valid)
              }
              data-testid="button-next"
            >
              Next
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button
              className="ml-auto"
              onClick={handleSubmit}
              disabled={!isStep4Valid || isSubmitting}
              data-testid="button-submit"
            >
              {isSubmitting ? "Submitting..." : "Submit Application"}
            </Button>
          )}
        </div>

        <div className="text-center text-sm text-muted-foreground mt-4">
          Already have an account?{" "}
          <button
            type="button"
            className="text-primary underline-offset-4 hover:underline"
            onClick={() => setLocation("/login")}
            data-testid="link-login"
          >
            Log in
          </button>
        </div>
      </Card>
    </div>
  );
}
