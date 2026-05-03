import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axiosClient from '../utils/axiosClient';
import { useNavigate } from 'react-router';
import {
  FileText,
  Code2,
  TestTube,
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Rocket
} from 'lucide-react';

// Zod schema matching the problem schema
const problemSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  tags: z.enum(['array', 'linkedList', 'recursion', 'basic']),
  visibleTestCases: z.array(
    z.object({
      input: z.string().min(1, 'Input is required'),
      output: z.string().min(1, 'Output is required'),
      explanation: z.string().min(1, 'Explanation is required')
    })
  ).min(1, 'At least one visible test case required'),
  hiddenTestCases: z.array(
    z.object({
      input: z.string().min(1, 'Input is required'),
      output: z.string().min(1, 'Output is required')
    })
  ).min(1, 'At least one hidden test case required'),
  startCode: z.array(
    z.object({
      language: z.enum(['C++', 'Java', 'JavaScript']),
      initialCode: z.string().min(1, 'Initial code is required')
    })
  ).length(3, 'All three languages required'),
  referenceSolution: z.array(
    z.object({
      language: z.enum(['C++', 'Java', 'JavaScript']),
      completeCode: z.string().min(1, 'Complete code is required')
    })
  ).length(3, 'All three languages required')
});

// Language configuration
const languageConfig = {
  'C++': { color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/30', icon: 'C++' },
  'Java': { color: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/30', icon: 'JV' },
  'JavaScript': { color: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', icon: 'JS' }
};

// Difficulty configuration
const difficultyConfig = {
  easy: { color: 'text-success', bg: 'bg-success/10', border: 'border-success/30' },
  medium: { color: 'text-warning', bg: 'bg-warning/10', border: 'border-warning/30' },
  hard: { color: 'text-error', bg: 'bg-error/10', border: 'border-error/30' }
};

// Tag configuration with icons
const tagConfig = {
  array: { label: 'Array', icon: '[]' },
  linkedList: { label: 'Linked List', icon: '->' },
  recursion: { label: 'Recursion', icon: '()' },
  basic: { label: 'Basic', icon: '#' }
};

function AdminPanel() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeCodeTab, setActiveCodeTab] = useState(0);
  const [expandedSections, setExpandedSections] = useState({
    basic: true,
    testCases: true,
    codeTemplates: true
  });

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(problemSchema),
    defaultValues: {
      difficulty: 'easy',
      tags: 'array',
      startCode: [
        { language: 'C++', initialCode: '' },
        { language: 'Java', initialCode: '' },
        { language: 'JavaScript', initialCode: '' }
      ],
      referenceSolution: [
        { language: 'C++', completeCode: '' },
        { language: 'Java', completeCode: '' },
        { language: 'JavaScript', completeCode: '' }
      ]
    }
  });

  const {
    fields: visibleFields,
    append: appendVisible,
    remove: removeVisible
  } = useFieldArray({
    control,
    name: 'visibleTestCases'
  });

  const {
    fields: hiddenFields,
    append: appendHidden,
    remove: removeHidden
  } = useFieldArray({
    control,
    name: 'hiddenTestCases'
  });

  const watchDifficulty = watch('difficulty');
  const watchTags = watch('tags');

  const toggleSection = (section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const response = await axiosClient.post('/problem/create', data);
      alert(response.data.message || 'Question created successfully!');
      navigate('/admin');
    } catch (error) {
      const errData = error.response?.data;
      let errorMsg = errData?.message || error.message;

      if (errData?.details) {
        errorMsg += `\n\nStatus: ${errData.details.status}`;
        if (errData.details.error) errorMsg += `\nError: ${errData.details.error}`;
        if (errData.details.expected) errorMsg += `\nExpected: ${errData.details.expected}`;
        if (errData.details.actual) errorMsg += `\nActual: ${errData.details.actual}`;
      }
      if (errData?.error) {
        errorMsg += `\n\nDetails: ${errData.error}`;
      }

      alert(`Error: ${errorMsg}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const languages = ['C++', 'Java', 'JavaScript'];

  return (
    <div className="min-h-screen bg-base-100">
      {/* Hero Header */}
      <div className="bg-gradient-to-br from-primary/10 via-purple-500/5 to-base-100 border-b border-base-300">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/30 rounded-2xl blur-xl"></div>
              <div className="relative p-4 bg-gradient-to-br from-primary to-purple-600 rounded-2xl shadow-lg">
                <Sparkles className="h-8 w-8 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-base-content">Add New Question</h1>
              <p className="text-base-content/60 mt-1">Design a coding challenge for the community</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-5xl mx-auto">

          {/* Basic Information Section */}
          <div className="bg-base-100 border border-base-300 rounded-2xl shadow-xl overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('basic')}
              className="w-full flex items-center justify-between p-5 bg-gradient-to-r from-base-200/80 to-base-200/40 hover:from-base-200 hover:to-base-200/60 transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-primary/15 rounded-xl">
                  <FileText className="h-5 w-5 text-primary" />
                </div>
                <div className="text-left">
                  <h2 className="text-lg font-semibold text-base-content">Basic Information</h2>
                  <p className="text-sm text-base-content/60">Title, description, and categorization</p>
                </div>
              </div>
              {expandedSections.basic ? (
                <ChevronDown className="h-5 w-5 text-base-content/50" />
              ) : (
                <ChevronRight className="h-5 w-5 text-base-content/50" />
              )}
            </button>

            {expandedSections.basic && (
              <div className="p-6 space-y-6">
                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-base-content mb-2">
                    Question Title
                  </label>
                  <input
                    {...register('title')}
                    placeholder="e.g., Two Sum, Binary Search, Merge Sort"
                    className={`w-full px-4 py-3 bg-base-200/50 border rounded-xl text-base-content placeholder:text-base-content/40 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all ${
                      errors.title ? 'border-error' : 'border-base-300'
                    }`}
                  />
                  {errors.title && (
                    <p className="mt-2 text-sm text-error flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {errors.title.message}
                    </p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-base-content mb-2">
                    Question Description
                  </label>
                  <textarea
                    {...register('description')}
                    placeholder="Describe the question, input format, output format, and constraints..."
                    rows={6}
                    className={`w-full px-4 py-3 bg-base-200/50 border rounded-xl text-base-content placeholder:text-base-content/40 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all resize-none ${
                      errors.description ? 'border-error' : 'border-base-300'
                    }`}
                  />
                  {errors.description && (
                    <p className="mt-2 text-sm text-error flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {errors.description.message}
                    </p>
                  )}
                </div>

                {/* Difficulty & Tags */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Difficulty */}
                  <div>
                    <label className="block text-sm font-medium text-base-content mb-3">
                      Difficulty Level
                    </label>
                    <div className="flex gap-3">
                      {['easy', 'medium', 'hard'].map((level) => (
                        <label
                          key={level}
                          className={`flex-1 cursor-pointer`}
                        >
                          <input
                            type="radio"
                            {...register('difficulty')}
                            value={level}
                            className="hidden"
                          />
                          <div className={`p-3 rounded-xl border-2 text-center font-medium transition-all ${
                            watchDifficulty === level
                              ? `${difficultyConfig[level].bg} ${difficultyConfig[level].border} ${difficultyConfig[level].color}`
                              : 'border-base-300 text-base-content/60 hover:border-base-content/30'
                          }`}>
                            {level.charAt(0).toUpperCase() + level.slice(1)}
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Tags */}
                  <div>
                    <label className="block text-sm font-medium text-base-content mb-3">
                      Category Tag
                    </label>
                    <div className="relative">
                      <select
                        {...register('tags')}
                        className="w-full px-4 py-3 bg-base-200/50 border border-base-300 rounded-xl text-base-content focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all appearance-none cursor-pointer"
                      >
                        {Object.entries(tagConfig).map(([value, { label, icon }]) => (
                          <option key={value} value={value}>
                            {icon} {label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-base-content/50 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Preview Badge */}
                <div className="flex items-center gap-3 p-4 bg-base-200/30 rounded-xl">
                  <span className="text-sm text-base-content/60">Preview:</span>
                  <span className={`px-3 py-1 rounded-lg text-sm font-medium ${difficultyConfig[watchDifficulty]?.bg} ${difficultyConfig[watchDifficulty]?.color}`}>
                    {watchDifficulty?.charAt(0).toUpperCase() + watchDifficulty?.slice(1)}
                  </span>
                  <span className="px-3 py-1 rounded-lg text-sm font-medium bg-primary/10 text-primary">
                    {tagConfig[watchTags]?.label}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Test Cases Section */}
          <div className="bg-base-100 border border-base-300 rounded-2xl shadow-xl overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('testCases')}
              className="w-full flex items-center justify-between p-5 bg-gradient-to-r from-base-200/80 to-base-200/40 hover:from-base-200 hover:to-base-200/60 transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-success/15 rounded-xl">
                  <TestTube className="h-5 w-5 text-success" />
                </div>
                <div className="text-left">
                  <h2 className="text-lg font-semibold text-base-content">Test Cases</h2>
                  <p className="text-sm text-base-content/60">
                    {visibleFields.length} visible, {hiddenFields.length} hidden
                  </p>
                </div>
              </div>
              {expandedSections.testCases ? (
                <ChevronDown className="h-5 w-5 text-base-content/50" />
              ) : (
                <ChevronRight className="h-5 w-5 text-base-content/50" />
              )}
            </button>

            {expandedSections.testCases && (
              <div className="p-6 space-y-8">
                {/* Visible Test Cases */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Eye className="h-5 w-5 text-success" />
                      <h3 className="font-semibold text-base-content">Visible Test Cases</h3>
                      <span className="px-2 py-0.5 bg-success/10 text-success text-xs rounded-full">
                        Shown to users
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => appendVisible({ input: '', output: '', explanation: '' })}
                      className="flex items-center gap-2 px-4 py-2 bg-success/10 text-success rounded-xl hover:bg-success/20 transition-all font-medium text-sm"
                    >
                      <Plus className="h-4 w-4" />
                      Add Test Case
                    </button>
                  </div>

                  {visibleFields.length === 0 && (
                    <div className="text-center py-8 border-2 border-dashed border-base-300 rounded-xl">
                      <TestTube className="h-10 w-10 text-base-content/30 mx-auto mb-2" />
                      <p className="text-base-content/50">No visible test cases yet</p>
                      <button
                        type="button"
                        onClick={() => appendVisible({ input: '', output: '', explanation: '' })}
                        className="mt-3 text-success hover:underline text-sm"
                      >
                        Add your first test case
                      </button>
                    </div>
                  )}

                  <div className="space-y-4">
                    {visibleFields.map((field, index) => (
                      <div
                        key={field.id}
                        className="p-4 bg-base-200/30 border border-base-300 rounded-xl space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="px-3 py-1 bg-success/10 text-success rounded-lg text-sm font-medium">
                            Example {index + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeVisible(index)}
                            className="p-2 text-error hover:bg-error/10 rounded-lg transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-base-content/60 mb-1">Input</label>
                            <textarea
                              {...register(`visibleTestCases.${index}.input`)}
                              placeholder="e.g., 5&#10;1 2 3 4 5"
                              rows={3}
                              className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-gray-100 font-mono text-sm placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary/50"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-base-content/60 mb-1">Expected Output</label>
                            <textarea
                              {...register(`visibleTestCases.${index}.output`)}
                              placeholder="e.g., 15"
                              rows={3}
                              className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-gray-100 font-mono text-sm placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary/50"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-base-content/60 mb-1">Explanation</label>
                          <textarea
                            {...register(`visibleTestCases.${index}.explanation`)}
                            placeholder="Explain why this output is correct..."
                            rows={2}
                            className="w-full px-3 py-2 bg-base-200/50 border border-base-300 rounded-lg text-base-content text-sm placeholder:text-base-content/40 focus:outline-none focus:ring-2 focus:ring-primary/50"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {errors.visibleTestCases && (
                    <p className="mt-2 text-sm text-error flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {errors.visibleTestCases.message}
                    </p>
                  )}
                </div>

                <div className="border-t border-base-300"></div>

                {/* Hidden Test Cases */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <EyeOff className="h-5 w-5 text-warning" />
                      <h3 className="font-semibold text-base-content">Hidden Test Cases</h3>
                      <span className="px-2 py-0.5 bg-warning/10 text-warning text-xs rounded-full">
                        For evaluation only
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => appendHidden({ input: '', output: '' })}
                      className="flex items-center gap-2 px-4 py-2 bg-warning/10 text-warning rounded-xl hover:bg-warning/20 transition-all font-medium text-sm"
                    >
                      <Plus className="h-4 w-4" />
                      Add Hidden Case
                    </button>
                  </div>

                  {hiddenFields.length === 0 && (
                    <div className="text-center py-8 border-2 border-dashed border-base-300 rounded-xl">
                      <EyeOff className="h-10 w-10 text-base-content/30 mx-auto mb-2" />
                      <p className="text-base-content/50">No hidden test cases yet</p>
                      <button
                        type="button"
                        onClick={() => appendHidden({ input: '', output: '' })}
                        className="mt-3 text-warning hover:underline text-sm"
                      >
                        Add your first hidden test case
                      </button>
                    </div>
                  )}

                  <div className="space-y-4">
                    {hiddenFields.map((field, index) => (
                      <div
                        key={field.id}
                        className="p-4 bg-base-200/30 border border-base-300 rounded-xl space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="px-3 py-1 bg-warning/10 text-warning rounded-lg text-sm font-medium">
                            Hidden #{index + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeHidden(index)}
                            className="p-2 text-error hover:bg-error/10 rounded-lg transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-base-content/60 mb-1">Input</label>
                            <textarea
                              {...register(`hiddenTestCases.${index}.input`)}
                              placeholder="Input for this test case..."
                              rows={3}
                              className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-gray-100 font-mono text-sm placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary/50"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-base-content/60 mb-1">Expected Output</label>
                            <textarea
                              {...register(`hiddenTestCases.${index}.output`)}
                              placeholder="Expected output..."
                              rows={3}
                              className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-gray-100 font-mono text-sm placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary/50"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {errors.hiddenTestCases && (
                    <p className="mt-2 text-sm text-error flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {errors.hiddenTestCases.message}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Code Templates Section */}
          <div className="bg-base-100 border border-base-300 rounded-2xl shadow-xl overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('codeTemplates')}
              className="w-full flex items-center justify-between p-5 bg-gradient-to-r from-base-200/80 to-base-200/40 hover:from-base-200 hover:to-base-200/60 transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-purple-500/15 rounded-xl">
                  <Code2 className="h-5 w-5 text-purple-500" />
                </div>
                <div className="text-left">
                  <h2 className="text-lg font-semibold text-base-content">Code Templates & Solutions</h2>
                  <p className="text-sm text-base-content/60">Starter code and reference solutions</p>
                </div>
              </div>
              {expandedSections.codeTemplates ? (
                <ChevronDown className="h-5 w-5 text-base-content/50" />
              ) : (
                <ChevronRight className="h-5 w-5 text-base-content/50" />
              )}
            </button>

            {expandedSections.codeTemplates && (
              <div className="p-6">
                {/* Language Tabs */}
                <div className="flex gap-2 mb-6">
                  {languages.map((lang, index) => {
                    const config = languageConfig[lang];
                    return (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setActiveCodeTab(index)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                          activeCodeTab === index
                            ? `${config.bg} ${config.color} ${config.border} border shadow-lg`
                            : 'bg-base-200 text-base-content/60 hover:bg-base-300 border border-transparent'
                        }`}
                      >
                        <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                          activeCodeTab === index ? 'bg-white/20' : 'bg-base-300'
                        }`}>
                          {config.icon}
                        </span>
                        {lang}
                      </button>
                    );
                  })}
                </div>

                {/* Code Editors */}
                {languages.map((lang, index) => (
                  <div
                    key={lang}
                    className={activeCodeTab === index ? 'block space-y-6' : 'hidden'}
                  >
                    {/* Starter Code */}
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <div className={`w-3 h-3 rounded-full ${languageConfig[lang].bg} ${languageConfig[lang].border} border`}></div>
                        <label className="text-sm font-medium text-base-content">
                          Starter Code Template
                        </label>
                        <span className="text-xs text-base-content/50">
                          (What users see initially)
                        </span>
                      </div>
                      <div className="rounded-xl overflow-hidden border border-gray-700">
                        <div className="flex items-center justify-between px-4 py-2 bg-gray-800 border-b border-gray-700">
                          <span className={`text-sm font-mono ${languageConfig[lang].color}`}>{lang}</span>
                          <span className="text-xs text-gray-500">starter_code</span>
                        </div>
                        <textarea
                          {...register(`startCode.${index}.initialCode`)}
                          placeholder={`// ${lang} starter code template...\n\n`}
                          rows={10}
                          className="w-full px-4 py-3 bg-gray-900 text-gray-100 font-mono text-sm placeholder:text-gray-600 focus:outline-none resize-none"
                        />
                      </div>
                      {errors.startCode?.[index]?.initialCode && (
                        <p className="mt-2 text-sm text-error flex items-center gap-1">
                          <AlertCircle className="h-4 w-4" />
                          {errors.startCode[index].initialCode.message}
                        </p>
                      )}
                    </div>

                    {/* Reference Solution */}
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <CheckCircle2 className={`h-4 w-4 ${languageConfig[lang].color}`} />
                        <label className="text-sm font-medium text-base-content">
                          Reference Solution
                        </label>
                        <span className="text-xs text-base-content/50">
                          (Must pass all test cases)
                        </span>
                      </div>
                      <div className="rounded-xl overflow-hidden border border-gray-700">
                        <div className="flex items-center justify-between px-4 py-2 bg-gray-800 border-b border-gray-700">
                          <span className={`text-sm font-mono ${languageConfig[lang].color}`}>{lang}</span>
                          <span className="text-xs text-gray-500">solution</span>
                        </div>
                        <textarea
                          {...register(`referenceSolution.${index}.completeCode`)}
                          placeholder={`// ${lang} complete solution...\n\n`}
                          rows={12}
                          className="w-full px-4 py-3 bg-gray-900 text-gray-100 font-mono text-sm placeholder:text-gray-600 focus:outline-none resize-none"
                        />
                      </div>
                      {errors.referenceSolution?.[index]?.completeCode && (
                        <p className="mt-2 text-sm text-error flex items-center gap-1">
                          <AlertCircle className="h-4 w-4" />
                          {errors.referenceSolution[index].completeCode.message}
                        </p>
                      )}
                    </div>
                  </div>
                ))}

                {/* Info Box */}
                <div className="mt-6 p-4 bg-gradient-to-r from-primary/5 to-purple-500/5 rounded-xl border border-primary/20">
                  <div className="flex items-start gap-3">
                    <div className="p-1.5 bg-primary/15 rounded-lg shrink-0 mt-0.5">
                      <Sparkles className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-base-content mb-1">Solution Validation</p>
                      <p className="text-xs text-base-content/60">
                        Your reference solutions will be automatically validated against all test cases before the question is created.
                        Make sure they produce the exact expected output.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex justify-end gap-4 pt-4">
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="px-6 py-3 bg-base-200 text-base-content rounded-xl hover:bg-base-300 transition-all font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-primary to-purple-600 text-white rounded-xl hover:shadow-[0_8px_30px_-4px_rgba(99,102,241,0.5)] hover:-translate-y-0.5 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Validating & Creating...
                </>
              ) : (
                <>
                  <Rocket className="h-5 w-5" />
                  Create Question
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AdminPanel;
