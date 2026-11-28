
"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { ApiError } from "@/app/lib/api/client"

export function useApiForm({
  schema,
  defaultValues = {},
  mutationFn,
  redirectTo,
}) {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  })

  const mutation = useMutation({
    mutationFn,
    retry: false,
  })

  const onSubmit = async (data) => {
    try {
      await mutation.mutateAsync(data)

      if (redirectTo) {
        window.location.replace(redirectTo)
      }
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.status === 422 &&
        Array.isArray(error.details)
      ) {
        for (const issue of error.details) {
          const field = issue.loc?.at(-1)

          if (field && Object.hasOwn(schema.shape, field)) {
            form.setError(field, {
              type: "server",
              message: issue.msg,
            })
          }
        }
      }

      form.setError("root.server", {
        message: error.message || "No se pudo completar la solicitud",
      })
    }
  }

  return {
    ...form,
    mutation,
    onSubmit: form.handleSubmit(onSubmit),
  }
}
