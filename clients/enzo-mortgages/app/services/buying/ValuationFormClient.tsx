"use client";

import dynamic from "next/dynamic";

const ValuationForm = dynamic(() => import("../../components/ValuationForm"), { ssr: false });

export default ValuationForm;
