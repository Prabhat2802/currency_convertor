const CURRENCIES = {
  USD:"US Dollar",     EUR:"Euro",
  GBP:"British Pound", JPY:"Japanese Yen",
  INR:"Indian Rupee",  AUD:"Australian Dollar",
  CAD:"Canadian Dollar", CHF:"Swiss Franc",
  CNY:"Chinese Yuan",  SGD:"Singapore Dollar",
  AED:"UAE Dirham",    MXN:"Mexican Peso",
  BRL:"Brazilian Real", KRW:"South Korean Won",
  HKD:"Hong Kong Dollar", NOK:"Norwegian Krone",
  SEK:"Swedish Krona", DKK:"Danish Krone",
  NZD:"New Zealand Dollar", ZAR:"South African Rand",
  TRY:"Turkish Lira",  THB:"Thai Baht",
  MYR:"Malaysian Ringgit", IDR:"Indonesian Rupiah",
  PLN:"Polish Zloty",  SAR:"Saudi Riyal",
  QAR:"Qatari Riyal",  EGP:"Egyptian Pound",
  PKR:"Pakistani Rupee", BDT:"Bangladeshi Taka",
  RUB:"Russian Ruble",
};

const FLAGS = {
  USD:"🇺🇸", EUR:"🇪🇺", GBP:"🇬🇧", JPY:"🇯🇵", INR:"🇮🇳",
  AUD:"🇦🇺", CAD:"🇨🇦", CHF:"🇨🇭", CNY:"🇨🇳", SGD:"🇸🇬",
  AED:"🇦🇪", MXN:"🇲🇽", BRL:"🇧🇷", KRW:"🇰🇷", HKD:"🇭🇰",
  NOK:"🇳🇴", SEK:"🇸🇪", DKK:"🇩🇰", NZD:"🇳🇿", ZAR:"🇿🇦",
  TRY:"🇹🇷", THB:"🇹🇭", MYR:"🇲🇾", IDR:"🇮🇩", PLN:"🇵🇱",
  SAR:"🇸🇦", QAR:"🇶🇦", EGP:"🇪🇬", PKR:"🇵🇰", BDT:"🇧🇩",
  RUB:"🇷🇺",
};

const TOP_CURRENCIES = [
  "EUR","GBP","JPY","INR","AUD",
  "CAD","CHF","CNY","SGD","AED",
  "MXN","BRL","KRW","HKD","ZAR",
  "TRY","SAR","PKR",
];

function getFlag(code) {
  return FLAGS[code] || "";
}