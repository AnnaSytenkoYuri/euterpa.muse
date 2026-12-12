"use client";
import { useId, useLayoutEffect, useRef } from "react";
import Select, { type SelectInstance } from "react-select";
import css from "./FormSelect.module.css";
import type { ControllerRenderProps } from "react-hook-form";
import { BookingFormInput } from "../../validation/bookingFormSchema";

interface Option {
  value: string;
  label: string;
}

interface formSelectProps {
  id: string;
  label: string;
  options: Option[];
  placeholder: string;
  error: string | undefined;

  field: ControllerRenderProps<
    BookingFormInput,
    "lessonFormat" | "vocalLevel" | "lessonTime"
  >;
}

export default function FormSelect({
  id,
  label,
  options,
  placeholder,
  field,
  error,
}: formSelectProps) {
  const errorId = useId();
  const selectRef = useRef<SelectInstance<Option> | null>(null);

  useLayoutEffect(() => {
    const input = selectRef.current?.inputRef;
    if (!input) {
      return;
    }

    const applyDescribedBy = () => {
      const describedBy = new Set(
        (input.getAttribute("aria-describedby") ?? "")
          .split(/\s+/)
          .filter(Boolean),
      );
      describedBy.delete(errorId);

      if (error) {
        describedBy.add(errorId);
      }

      const next =
        describedBy.size === 0 ? null : Array.from(describedBy).join(" ");
      const current = input.getAttribute("aria-describedby");

      if (current === next) {
        return;
      }

      if (next === null) {
        input.removeAttribute("aria-describedby");
        return;
      }

      input.setAttribute("aria-describedby", next);
    };

    applyDescribedBy();

    const observer = new MutationObserver(applyDescribedBy);
    observer.observe(input, {
      attributes: true,
      attributeFilter: ["aria-describedby"],
    });

    return () => observer.disconnect();
  }, [error, errorId]);

  return (
    <div className={css.field}>
      <label htmlFor={id} className={css.label}>
        {label}
      </label>
      <Select
        ref={(instance) => {
          selectRef.current = instance;
          field.ref(instance);
        }}
        value={options.find((option) => option.value === field.value)}
        onChange={(selectedOption) =>
          field.onChange(selectedOption?.value ?? "")
        }
        onBlur={field.onBlur}
        inputId={id}
        options={options}
        name={field.name}
        placeholder={placeholder}
        isSearchable={false}
        unstyled
        aria-invalid={error ? true : undefined}
        classNames={{
          control: ({isFocused}) => `${css.control} ${isFocused ? css.controlFocused : ""} ${error ? css.inputError : "" }`,
          valueContainer: () => css.valueContainer,
          placeholder: () => css.placeholder,
          singleValue: () => css.singleValue,
          menu: () => css.menu,
          option: ({ isFocused, isSelected }) =>
            `${css.option}
            ${isFocused ? css.optionFocused : ""}
            ${isSelected ? css.optionSelected : ""}`,
          indicatorSeparator: () => css.separator,
          dropdownIndicator: () => css.dropdownIndicator,
        }}
      />
      {error && (
        <p id={errorId} className={css.error}>
          {error}
        </p>
      )}
    </div>
  );
}
