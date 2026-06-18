"use client";

import dynamic from "next/dynamic";

const InstantRateQuoteForm = dynamic(() => import("./InstantRateQuoteForm"), { ssr: false });

export default InstantRateQuoteForm;
