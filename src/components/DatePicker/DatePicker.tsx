"use client";

import { useId } from "react";
import ReactDatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useLocale, useTranslations } from "next-intl";
import { de } from "date-fns/locale/de";
import { enUS } from "date-fns/locale/en-US";
import { uk } from "date-fns/locale/uk";
import type { Locale } from "date-fns";

import type { ControllerRenderProps } from "react-hook-form";
import type { BookingFormInput } from "../../validation/bookingFormSchema";
import css from "./DatePicker.module.css";

const dateFnsLocales = {
  en: enUS,
  de,
  uk,
} as const satisfies Record<string, Locale>;

const weekStartsOn = {
  en: 0,
  de: 1,
  uk: 1,
} as const;

function appLocale(locale: string): keyof typeof dateFnsLocales {
  if (locale === "de" || locale === "uk") {
    return locale;
  }

  return "en";
}

function LocalizedCalendarContainer({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  const t = useTranslations("DatePicker");

  return (
    <div
      className={className}
      role="dialog"
      aria-modal="true"
      aria-label={t("chooseDate")}
      translate="no"
    >
      {children}
    </div>
  );
}

interface DatePickerProps {
  field: ControllerRenderProps<BookingFormInput, "date">;
  label: string;
  placeholder: string;
  error?: string;
}

export default function DatePicker({
  field,
  label,
  placeholder,
  error,
}: DatePickerProps) {
  const inputId = useId();
  const errorId = useId();
  const locale = appLocale(useLocale());
  const t = useTranslations("DatePicker");

  return (
    <div className={css.field}>
      <label className={css.label} htmlFor={inputId}>
        {label}
      </label>

      <ReactDatePicker
        ref={(instance) => {
          field.ref(
            instance
              ? {
                  focus: () => {
                    instance.setFocus();
                  },
                }
              : null,
          );
        }}
        id={inputId}
        selected={field.value}
        onChange={(date: Date| null) => field.onChange(date)}
        dateFormat="dd.MM.yyyy"
        locale={dateFnsLocales[locale]}
        calendarStartDay={weekStartsOn[locale]}
        previousMonthButtonLabel={t("previousMonth")}
        nextMonthButtonLabel={t("nextMonth")}
        previousMonthAriaLabel={t("previousMonth")}
        nextMonthAriaLabel={t("nextMonth")}
        chooseDayAriaLabelPrefix={t("chooseDay")}
        disabledDayAriaLabelPrefix={t("unavailableDay")}
        calendarContainer={LocalizedCalendarContainer}
        minDate={new Date()}
        placeholderText={placeholder}
        className={`${css.input} ${error ? css.inputError : ""}`}
        ariaInvalid={error ? "true" : undefined}
        ariaDescribedBy={error ? errorId : undefined}
      />

      {error && (
        <p id={errorId} className={css.error}>
          {error}
        </p>
      )}
    </div>
  );
}
