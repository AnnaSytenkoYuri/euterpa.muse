"use client";
import css from "./BookingForm.module.css";
import FormSelect from "../FormSelect/FormSelect";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  BookingFormInput,
  bookingSchema,
} from "../../validation/bookingFormSchema";
import { useEffect, useId, useState } from "react";
import type { BaseSyntheticEvent } from "react";
import DatePicker from "../DatePicker/DatePicker";
import {
  lessonOptions,
  lessonTimeOptions,
  levelOptions,
} from "@/constants/formOptions";
import { Link } from "../../../i18n/navigation";
import { useTranslations } from "next-intl";

interface BookingFormProps {
  onClose: () => void;
}

export default function BookingForm({ onClose }: BookingFormProps) {
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const websiteId = useId();
  const nameId = useId();
  const nameErrorId = useId();
  const emailId = useId();
  const emailErrorId = useId();
  const phoneId = useId();
  const phoneErrorId = useId();
  const messageId = useId();
  const messageErrorId = useId();
  const t = useTranslations("BookingForm");
  
  const translatedLessonOptions = lessonOptions.map((option) => ({
    value: option.value,
    label: t(`lessonOptions.${option.value}`),
  }));
  
  const translatedLevelOptions = levelOptions.map((option) => ({
    value: option.value,
    label: t(`levelOptions.${option.value}`),
  }));

  const {
    register,
    setFocus,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormInput>({
    resolver: zodResolver(bookingSchema),
    shouldFocusError: true,

    defaultValues: {
      name: "",
      email: "",
      phone: "",
      lessonFormat: "",
      vocalLevel: "",
      date: null,
      lessonTime: "",
      message: "",
    },
  });

  const onSubmit = async (data: BookingFormInput, event?: BaseSyntheticEvent) => {
    setSubmitError(null);
    const websiteField = event?.target instanceof HTMLFormElement
      ? event.target.elements.namedItem("website")
      : null;
    const website = websiteField instanceof HTMLInputElement ? websiteField.value : "";

    try {
      const response = await fetch("/api/booking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...data,
          website,
        }),
      });

      let result: { success?: boolean } | null = null;

      try {
        result = await response.json();
      } catch {
        setSubmitError(t("submitError"));
        return;
      }

      if (!response.ok || result?.success !== true) {
        setSubmitError(t("submitError"));
        return;
      }

      setSubmitError(null);
      setIsSuccess(true);
      await new Promise((resolve) => setTimeout(resolve, 2000));
      reset();
      if (websiteField instanceof HTMLInputElement) {
        websiteField.value = "";
      }
      onClose();
    } catch {
      setSubmitError(t("submitError"));
    }
  };

  useEffect(() => {
    setFocus("name");
  }, [setFocus]);

  return (
    <div className={css.bookingForm}>
      <header className={css.header}>
        <h2 id="booking-modal-title" className={css.title}>
          {t("title")}
        </h2>
        <p className={css.description}>{t("subtitle")}</p>
      </header>
      <form className={css.form} onSubmit={handleSubmit(onSubmit)}>
        <div className={css.website} aria-hidden="true">
          <label htmlFor={websiteId}>Website</label>
          <input
            id={websiteId}
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            defaultValue=""
            data-1p-ignore="true"
            data-lpignore="true"
          />
        </div>
        <div className={css.inputGroup}>
          <div>
            <label className={css.label} htmlFor={nameId}>
              {t("namePlaceholder")}
            </label>
            <input
              {...register("name")}
              id={nameId}
              type="text"
              autoComplete="name"
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name?.message ? nameErrorId : undefined}
              className={`${css.input} ${errors.name ? css.inputError : ""}`}
            />
            {errors.name?.message && (
              <p id={nameErrorId} className={css.error}>
                {t(`validation.${errors.name.message}`)}
              </p>
            )}
          </div>
          <div>
            <label className={css.label} htmlFor={emailId}>
              {t("emailPlaceholder")}
            </label>
            <input
              {...register("email")}
              id={emailId}
              type="email"
              autoComplete="email"
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email?.message ? emailErrorId : undefined}
              className={`${css.input} ${errors.email ? css.inputError : ""}`}
            />
            {errors.email?.message && (
              <p id={emailErrorId} className={css.error}>
                {t(`validation.${errors.email.message}`)}
              </p>
            )}
          </div>
          <div>
            <label className={css.label} htmlFor={phoneId}>
              {t("phonePlaceholder")}
            </label>
            <input
              {...register("phone")}
              id={phoneId}
              type="tel"
              autoComplete="tel"
              aria-invalid={errors.phone ? true : undefined}
              aria-describedby={errors.phone?.message ? phoneErrorId : undefined}
              className={`${css.input} ${errors.phone ? css.inputError : ""}`}
            />
            {errors.phone?.message && (
              <p id={phoneErrorId} className={css.error}>
                {t(`validation.${errors.phone.message}`)}
              </p>
            )}
          </div>
        </div>
        <Controller
          name="lessonFormat"
          control={control}
          render={({ field }) => (
            <FormSelect
              field={field}
              id="lessonFormat"
              label={t("lessonFormatLabel")}
              placeholder={t("lessonFormatPlaceholder")}
              options={translatedLessonOptions}
              error={ errors.lessonFormat?.message
                ? t(`validation.${errors.lessonFormat.message}`)
                : undefined}
            />
          )}
        />

        <Controller
          name="date"
          control={control}
          render={({ field }) => (
            <DatePicker
              field={field}
              label={t("dateLabel")}
              placeholder={t("datePlaceholder")}
              error={ errors.date?.message
                ? t(`validation.${errors.date.message}`)
                : undefined}
            />
          )}
        />

        <Controller
          name="lessonTime"
          control={control}
          render={({ field }) => (
            <FormSelect
              field={field}
              id="time"
              label={t("timeLabel")}
              placeholder={t("timePlaceholder")}
              options={lessonTimeOptions}
              error={ errors.lessonTime?.message
                ? t(`validation.${errors.lessonTime.message}`)
                : undefined}
            />
          )}
        />

        <Controller
          name="vocalLevel"
          control={control}
          render={({ field }) => (
            <FormSelect
              field={field}
              id="level"
              label={t("levelLabel")}
              placeholder={t("levelPlaceholder")}
              options={translatedLevelOptions}
              error={ errors.vocalLevel?.message
                ? t(`validation.${errors.vocalLevel.message}`)
                : undefined}
            />
          )}
        />

        <div className={css.field}>
          <label className={css.label} htmlFor={messageId}>
            {t("messageLabel")}{" "}
            <span className={css.optional}>({t("optional")})</span>
          </label>
          <textarea
            {...register("message")}
            id={messageId}
            className={`${css.textarea} ${errors.message ? css.inputError : ""}`}
            placeholder={t("messagePlaceholder")}
            aria-invalid={errors.message ? true : undefined}
            aria-describedby={errors.message?.message ? messageErrorId : undefined}
          />
          {errors.message?.message && (
            <p id={messageErrorId} className={css.error}>
              {t(`validation.${errors.message.message}`)}
            </p>
          )}
        </div>

        {submitError && !isSuccess && (
          <p className={css.error} role="alert">
            {submitError}
          </p>
        )}
        {isSuccess && (
          <div className={css.success}>
            <p className={css.successTitle}>✓ {t("successTitle")}</p>
            <p className={css.successText}>{t("successText")}</p>
          </div>
        )}
        <button className={css.bookBtn} disabled={isSubmitting}>
          {isSubmitting ? t("sending") : t("bookNow")}
        </button>
      </form>
      <p className={css.policy}>
        {t("policyBefore")}{" "}
        <Link href="/privacy">
          <strong>{t("privacyPolicy")}</strong>
        </Link>
        .
      </p>
    </div>
  );
}
