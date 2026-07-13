"use client";

import dynamic from "next/dynamic";

const PageCanvas = dynamic(() => import("./PageCanvas"), { ssr: false });

export default PageCanvas;
