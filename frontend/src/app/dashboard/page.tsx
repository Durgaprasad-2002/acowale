"use client";

import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { MessageSquare, Calendar, Search, Filter, Radio } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const API = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/feedback`;
const PAGE_SIZE = 5;

interface Feedback {
  id: string;
  category: string;
  comment: string;
  createdAt: string;
}

interface Analytics {
  total: number;
  distribution: { category: string; count: number }[];
  recent: Feedback[];
}

export default function Dashboard() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [totalFeedbacks, setTotalFeedbacks] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [connected, setConnected] = useState(false);

  const fetchAll = useCallback(async () => {
    try {
      const [analyticsRes, feedbacksRes] = await Promise.all([
        axios.get(`${API}/analytics`),
        axios.get(API, {
          params: {
            search,
            category: categoryFilter !== "all" ? categoryFilter : "",
            limit: PAGE_SIZE,
            offset: (page - 1) * PAGE_SIZE,
          },
        }),
      ]);
      setAnalytics(analyticsRes.data);
      setFeedbacks(feedbacksRes.data.data);
      setTotalFeedbacks(feedbacksRes.data.total);
    } catch (err) {
      console.error(err);
    }
  }, [search, categoryFilter, page]);

  useEffect(() => {
    setTimeout(fetchAll, 0);
  }, [fetchAll]);

  const totalPages = Math.max(1, Math.ceil(totalFeedbacks / PAGE_SIZE));
  const startItem = totalFeedbacks === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(page * PAGE_SIZE, totalFeedbacks);

  useEffect(() => {
    const es = new EventSource(`${API}/stream`);

    es.onopen = () => setConnected(true);

    es.onmessage = (event) => {
      if (event.data === "connected") return;
      try {
        const payload = JSON.parse(event.data);
        if (payload.type === "new_feedback") {
          setAnalytics(payload.analytics);
          setFeedbacks((prev) => [payload.feedback, ...prev].slice(0, 10));
          setTotalFeedbacks((prev) => prev + 1);
        }
      } catch {}
    };

    es.onerror = () => {
      setConnected(false);
    };

    return () => es.close();
  }, []);

  if (!analytics) {
    return (
      <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-7xl mx-auto space-y-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-4 w-96" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <Skeleton className="h-32 w-full rounded-xl" />
          </div>
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Feedback Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Real-time monitor and analytics for customer feedback
            </p>
          </div>
          <div className="flex items-center text-sm">
            <Radio
              className={`h-4 w-4 mr-2 ${connected ? "text-green-500" : "text-red-400"}`}
            />
            <span className={connected ? "text-green-600" : "text-red-500"}>
              {connected ? "Live" : "Disconnected"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Card className="shadow-sm border-0 ring-1 ring-slate-200">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">
                Total Feedback
              </CardTitle>
              <MessageSquare className="h-4 w-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">
                {analytics.total}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-sm border-0 ring-1 ring-slate-200">
          <CardHeader>
            <CardTitle>Category Distribution</CardTitle>
            <CardDescription>
              A breakdown of submissions by category
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.distribution}>
                <XAxis
                  dataKey="category"
                  axisLine={false}
                  tickLine={false}
                  fontSize={12}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  fontSize={12}
                  className="text-slate-500"
                />
                <Tooltip
                  cursor={{ fill: "rgba(241, 245, 249, 0.5)" }}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "none",
                    boxShadow:
                      "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
                  }}
                />
                <Bar dataKey="count" fill="#0f172a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-0 ring-1 ring-slate-200">
          <CardHeader className="border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0 pb-6">
            <div className="space-y-1">
              <CardTitle>Recent Submissions</CardTitle>
              <CardDescription>
                Browse through the latest feedback
              </CardDescription>
            </div>

            <div className="flex space-x-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Search comments..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="pl-9"
                />
              </div>

              <div className="w-40 relative">
                <Filter className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 z-10" />
                <Select
                  value={categoryFilter}
                  onValueChange={(v) => {
                    setCategoryFilter(v || "all");
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="pl-9">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="Bug Report">Bug Report</SelectItem>
                    <SelectItem value="Feature Request">
                      Feature Request
                    </SelectItem>
                    <SelectItem value="General Feedback">
                      General Feedback
                    </SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {feedbacks.length === 0 ? (
                <div className="p-12 text-center text-slate-500">
                  No feedback found
                </div>
              ) : (
                feedbacks.map((feedback) => (
                  <div
                    key={feedback.id}
                    className="p-6 transition-colors hover:bg-slate-50/50"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <Badge
                        variant="secondary"
                        className="bg-slate-100 text-slate-700 hover:bg-slate-200"
                      >
                        {feedback.category}
                      </Badge>
                      <div className="flex items-center text-xs text-slate-500 font-medium">
                        <Calendar className="mr-1.5 h-3.5 w-3.5" />
                        {new Date(feedback.createdAt).toLocaleString(
                          undefined,
                          {
                            dateStyle: "medium",
                            timeStyle: "short",
                          },
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {feedback.comment}
                    </p>
                  </div>
                ))
              )}
            </div>
            <div className="flex flex-col gap-3 border-t border-slate-100 px-6 py-4 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
              <div>
                Showing {startItem}-{endItem} of {totalFeedbacks}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                >
                  Previous
                </Button>
                <span className="min-w-20 text-center">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() =>
                    setPage((current) => Math.min(totalPages, current + 1))
                  }
                >
                  Next
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
