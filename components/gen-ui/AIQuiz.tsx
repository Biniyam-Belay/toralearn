"use client";

import React from 'react';
import { Quiz } from './Quiz';

// Simple wrapper to ensure clean export for AI SDK
export const AIQuiz = (props: any) => {
    return <Quiz {...props} />;
};
