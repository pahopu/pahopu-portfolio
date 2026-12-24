"use client";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CONTACT_EMAIL, HERO_ANIMATION } from "@/constants";
import { getCv } from "@/lib/cv";
import { cn } from "@/lib/utils";
import emailjs from "@emailjs/browser";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  Github,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
} from "lucide-react";
import { SectionDecor } from "@/components/shared/section-decor";
import Link from "next/link";
import { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { useLocale, useTranslations } from "next-intl";

type ContactFormInputs = {
  user_name: string;
  user_email: string;
  subject: string;
  message: string;
  // Honeypot: real visitors never see or fill it.
  website: string;
};

// Submissions sooner than this after the form rendered are treated as automated.
const MIN_SUBMIT_MS = 3000;
const isTooFast = (since: number) => Date.now() - since < MIN_SUBMIT_MS;

const MotionCard = motion(Card);

export const ContactSection = () => {
  const t = useTranslations("contact");
  const cv = getCv(useLocale());
  const [renderedAt] = useState(() => Date.now());
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormInputs>();

  const onSubmit: SubmitHandler<ContactFormInputs> = async ({ website, ...data }) => {
    setStatus("idle");
    // Honeypot filled: drop silently and look successful so bots learn nothing.
    if (website) {
      setStatus("success");
      reset();
      setTimeout(() => setStatus("idle"), 5000);
      return;
    }
    // Too fast to be a person typing a message: ask to retry, send nothing.
    if (isTooFast(renderedAt)) {
      setStatus("error");
      return;
    }
    try {
      await emailjs.send(
        process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID!,
        process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID!,
        data,
        process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY!
      );
      setStatus("success");
      reset();
      setTimeout(() => setStatus("idle"), 5000);
    } catch (error) {
      console.error("FAILED...", error);
      setStatus("error");
    }
  };

  return (
    <section id="contact" className="relative w-full py-16 md:py-20 overflow-hidden">
      <div className="absolute inset-0 bg-[#F0F8FF]/40 dark:bg-section-deep/20" />
      <div className="dark:hidden absolute bottom-0 right-0 w-[600px] h-[400px] bg-[#C8E645]/12 rounded-full blur-[100px] -z-10" />
      <div className="dark:hidden absolute top-0 left-0 w-[500px] h-[400px] bg-[#5B8FE8]/12 rounded-full blur-[100px] -z-10" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,var(--background)_90%)]" />
      <SectionDecor seed={5} />

      <div className="container px-4 md:px-6 mx-auto max-w-6xl relative z-10">
        <motion.div
          variants={HERO_ANIMATION.container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid md:grid-cols-2 gap-12 lg:gap-24 items-start"
        >
          {/* Left column */}
          <div className="min-w-0 space-y-8">
            <motion.div variants={HERO_ANIMATION.item} className="space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/15 border border-primary/25 text-primary-ink font-semibold text-sm">
                <Mail className="h-3.5 w-3.5" /> {t("label")}
              </div>
              <h2 className="text-4xl font-bold tracking-tighter sm:text-5xl">
                {t("heading")}{" "}
                <span className="inline-block text-primary-ink">{t("accent")}</span>
              </h2>
              <p className="text-muted-foreground text-lg leading-relaxed max-w-md">
                {t("subheading")}
              </p>
            </motion.div>

            <motion.div variants={HERO_ANIMATION.item} className="space-y-4 font-medium">
              <Link
                href={`mailto:${CONTACT_EMAIL}`}
                className="select-none flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl border bg-card/50 hover:bg-primary/5 hover:border-primary/30 transition-all group"
              >
                <div className="p-3 shrink-0 rounded-lg bg-primary/10 text-[#1B2E6E] dark:text-primary group-hover:scale-110 transition-transform">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm text-muted-foreground">{t("email_prompt")}</p>
                  <p className="text-[13px] min-[380px]:text-sm sm:text-base [overflow-wrap:anywhere] font-semibold text-foreground group-hover:text-primary-ink transition-colors">
                    {CONTACT_EMAIL.split("@")[0]}
                    <wbr />@{CONTACT_EMAIL.split("@")[1]}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 ml-auto shrink-0 text-muted-foreground group-hover:translate-x-1 transition-transform" />
              </Link>

              <div className="flex gap-4">
                <Link
                  href="https://github.com/pahopu"
                  target="_blank"
                  className="select-none flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border bg-card/50 hover:bg-card hover:border-foreground/30 transition-all"
                >
                  <Github className="w-5 h-5" />
                  <span>GitHub</span>
                </Link>
                <Link
                  href="https://www.linkedin.com/in/pahopu"
                  target="_blank"
                  className="select-none flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border bg-card/50 hover:bg-[#5B8FE8]/10 hover:border-[#5B8FE8]/30 hover:text-blue-ink transition-all"
                >
                  <Linkedin className="w-5 h-5" />
                  <span>LinkedIn</span>
                </Link>
              </div>

              <a
                href={cv.href}
                download={cv.fileName}
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "select-none w-full gap-2 rounded-xl font-semibold border-primary/30 hover:bg-primary/5"
                )}
              >
                {t("download_cv")} <Download className="h-4 w-4" />
              </a>

              <div className="space-y-1.5 pt-1 text-sm font-normal text-muted-foreground">
                <p>{t("talk_line")}</p>
                <p className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {t("location")}
                </p>
              </div>
            </motion.div>
          </div>

          {/* Right column — form */}
          <motion.div variants={HERO_ANIMATION.item} className="min-w-0">
            <MotionCard className="border-primary/20 bg-linear-to-br from-primary/5 via-card to-card relative overflow-hidden shadow-lg">

              <CardHeader className="max-sm:px-4">
                <CardTitle className="flex items-center gap-2 text-[#1B2E6E] dark:text-primary">
                  <MessageSquare className="w-5 h-5" /> {t("send_label")}
                </CardTitle>
                <CardDescription>{t("response_note")}</CardDescription>
              </CardHeader>

              <CardContent className="max-sm:px-4">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  {/* Honeypot: visually hidden, unreachable by keyboard and screen readers. */}
                  <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                    <input
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      data-testid="contact-website"
                      {...register("website")}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider">
                        {t("name_label")}
                      </label>
                      <Input
                        {...register("user_name", { required: true })}
                        placeholder={t("name_placeholder")}
                        disabled={isSubmitting}
                        className={`bg-background/50 focus:bg-background transition-colors ${
                          errors.user_name
                            ? "border-red-500 focus-visible:ring-red-500"
                            : "focus-visible:ring-primary/50 border-primary/10"
                        }`}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider">
                        {t("email_label")}
                      </label>
                      <Input
                        {...register("user_email", {
                          required: true,
                          pattern: /^\S+@\S+$/i,
                        })}
                        placeholder={t("email_placeholder")}
                        type="email"
                        disabled={isSubmitting}
                        className={`bg-background/50 focus:bg-background transition-colors ${
                          errors.user_email
                            ? "border-red-500 focus-visible:ring-red-500"
                            : "focus-visible:ring-primary/50 border-primary/10"
                        }`}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider">
                      {t("subject_label")}
                    </label>
                    <Input
                      {...register("subject", { required: true })}
                      placeholder={t("subject_placeholder")}
                      disabled={isSubmitting}
                      className={`bg-background/50 focus:bg-background transition-colors ${
                        errors.subject
                          ? "border-red-500 focus-visible:ring-red-500"
                          : "focus-visible:ring-primary/50 border-primary/10"
                      }`}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-muted-foreground tracking-wider">
                      {t("message_label")}
                    </label>
                    <Textarea
                      {...register("message", { required: true })}
                      placeholder={t("message_placeholder")}
                      className={`min-h-[150px] bg-background/50 focus:bg-background transition-colors resize-none ${
                        errors.message
                          ? "border-red-500 focus-visible:ring-red-500"
                          : "focus-visible:ring-primary/50 border-primary/10"
                      }`}
                      disabled={isSubmitting}
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full gap-2 mt-2 bg-cta text-cta-foreground hover:bg-cta-hover font-bold rounded-full border-none"
                    size="lg"
                    disabled={isSubmitting || status === "success"}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {t("sending_btn")}
                      </>
                    ) : status === "success" ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        {t("sent_btn")}
                      </>
                    ) : (
                      <>
                        {t("send_btn")} <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </Button>

                  {status === "error" && (
                    <p className="text-xs text-red-500 text-center animate-in fade-in slide-in-from-top-1">
                      {t("error_msg")}
                    </p>
                  )}
                  {Object.keys(errors).length > 0 && (
                    <p className="text-xs text-red-500 text-center animate-in fade-in slide-in-from-top-1">
                      {t("validation_msg")}
                    </p>
                  )}
                </form>
              </CardContent>
            </MotionCard>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
