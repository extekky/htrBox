import s from "./ProfilePage.module.css";

export function SbpLogo() {
  return (
    <svg
      role="img"
      aria-label="СБП"
      className={s.paymentLogoImg}
      viewBox="0 0 1018 1255"
      fill="none"
    >
      <path
        d="M0 273.172L151.98 544.827V710.529L0.177792 981.65L0 273.172Z"
        fill="var(--sbp-indigo)"
      />
      <path
        d="M583.544 445.975L725.955 358.689L1017.41 358.418L583.544 624.206V445.975Z"
        fill="var(--sbp-red)"
      />
      <path
        d="M582.738 271.572L583.544 631.234L431.208 537.632V0L582.738 271.572Z"
        fill="var(--sbp-yellow)"
      />
      <path
        d="M1017.41 358.418L725.944 358.689L582.738 271.572L431.208 0L1017.41 358.418Z"
        fill="var(--sbp-orange)"
      />
      <path
        d="M583.544 983.157V808.659L431.208 716.835L431.291 1255L583.544 983.157Z"
        fill="var(--sbp-lime)"
      />
      <path
        d="M725.599 896.666L151.97 544.827L0 273.172L1016.79 896.31L725.599 896.666Z"
        fill="var(--sbp-blue)"
      />
      <path
        d="M431.302 1255L583.533 983.157L725.589 896.666L1016.78 896.311L431.302 1255Z"
        fill="var(--sbp-green)"
      />
      <path
        d="M0.177734 981.651L432.452 716.846L287.123 627.678L151.98 710.529L0.177734 981.651Z"
        fill="var(--sbp-purple)"
      />
    </svg>
  );
}
