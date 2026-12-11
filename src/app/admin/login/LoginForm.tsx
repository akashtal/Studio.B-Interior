"use client";

import { useActionState } from "react";
import { login, type FormState } from "../actions";
import { FormMessage, SubmitButton } from "../ui";
import styles from "../admin.module.css";

export default function LoginForm({ twoStep }: { twoStep: boolean }) {
  const [state, action] = useActionState<FormState, FormData>(login, {});
  return (
    <form action={action} className={styles.form}>
      <FormMessage state={state} />
      <div className={styles.field}>
        <label className={styles.label} htmlFor="username">
          Username
        </label>
        <input
          id="username"
          name="username"
          className={styles.input}
          autoComplete="username"
          defaultValue={state.values?.username}
          key={state.at}
          required
          autoFocus
        />
      </div>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="password">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          className={styles.input}
          autoComplete="current-password"
          required
        />
      </div>
      {twoStep && (
        <div className={styles.field}>
          <label className={styles.label} htmlFor="code">
            6-digit code
          </label>
          <input
            id="code"
            name="code"
            className={styles.input}
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9 ]{6,7}"
            maxLength={7}
            placeholder="From your authenticator app"
            required
          />
        </div>
      )}
      <SubmitButton pending="Signing in…">Log in</SubmitButton>
    </form>
  );
}
