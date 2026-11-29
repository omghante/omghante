import type { Metadata } from "next";
import DocBlogViewer from "@/components/DocBlogViewer";

export const metadata: Metadata = {
  title: "Engineering Blog · Om Ghante",
  description:
    "Long-form essays, distributed systems experiments, and technical deep-dives by Om Ghante.",
};

const blogPosts = [
  {
    id: "homelab",
    slug: "homelab",
    date: "Nov 06, 2026",
    title: "Building My Homelab: Proxmox, Docker, Dokploy and Cloudflare",
    subtitle:
      "How I turned an ASUS ROG laptop into a small self-hosted deployment platform, from Proxmox and Ubuntu Server to Docker, Dokploy and Cloudflare Tunnel.",
    summary:
      "A complete guide to self-hosting backend microservices, message brokers, and databases locally with zero public cloud compute expenses.",
    tags: [
      { label: "Homelab", color: "text-blue-600 bg-blue-50 border-blue-200" },
      { label: "Proxmox", color: "text-amber-800 bg-amber-50 border-amber-200" },
      { label: "Ubuntu", color: "text-orange-800 bg-orange-50 border-orange-200" },
      { label: "Docker", color: "text-sky-800 bg-sky-50 border-sky-200" },
    ],
  },
  {
    id: "amazons-scot-and-my-cascade",
    slug: "amazons-scot-and-my-cascade",
    date: "Apr 05, 2026",
    title: "Amazon's SCOT and my CASCADE: Causal Adaptive Scored Conflict-Free Reconciliation",
    subtitle:
      "Handling concurrent inventory deltas, multi-region partitions, and trust-scored conflict resolution across e-commerce architectures.",
    summary:
      "How a single 4-step adaptive merge pipeline handles concurrent inventory deltas, multi-region partitions, and trust-scored conflict resolution across e-commerce, offline POS, and fintech ledger architectures.",
    tags: [
      { label: "DistributedSystems" },
      { label: "CASCADE" },
      { label: "Consensus" },
      { label: "Reconciliation" },
    ],
  },
  {
    id: "amazons-scot-and-my-cortex",
    slug: "amazons-scot-and-my-cortex",
    date: "Apr 03, 2026",
    title: "Amazon's Outages and my CORTEX: Unifying 5 Signals to Prevent Retry Storms",
    subtitle:
      "Why traditional exponential backoff and independent circuit breakers fail under pressure, and how computing a Composite Pressure Score stops cascading failure loops.",
    summary:
      "Why traditional exponential backoff and independent circuit breakers fail under pressure, and how computing a single Composite Pressure Score (CPS) stops cascading failure loops across microservices.",
    tags: [
      { label: "Microservices" },
      { label: "CORTEX" },
      { label: "Resilience" },
      { label: "RetryStorms" },
    ],
  },
  {
    id: "amazons-scot-and-my-rapid",
    slug: "amazons-scot-and-my-rapid",
    date: "Apr 01, 2026",
    title: "Amazon's SCOT and my RAPID: Sub-15ms Multi-Objective Constraint Propagation",
    subtitle:
      "Solving NP-hard combinatorial order routing, fulfillment allocation, and multi-resource distribution in sub-15ms without commercial LP solvers.",
    summary:
      "How to solve NP-hard combinatorial order routing, fulfillment allocation, and multi-resource distribution in sub-15ms without expensive commercial LP solvers.",
    tags: [
      { label: "Algorithms" },
      { label: "RAPID" },
      { label: "CombinatorialOptimization" },
    ],
  },
  {
    id: "deployment-safety-and-my-rollbackx",
    slug: "deployment-safety-and-my-rollbackx",
    date: "Mar 28, 2026",
    title: "Zero-Downtime Resilience: Health-Aware Rollouts & Automated Rollbacks with ROLLBACKX",
    subtitle:
      "How dependency graph topology, BFS blast radius analysis, and real-time canary health scoring eliminate silent deployment outages.",
    summary:
      "How dependency graph topology, BFS blast radius analysis, and real-time canary health scoring eliminate silent deployment outages across complex microservice architectures.",
    tags: [
      { label: "DevOps" },
      { label: "ROLLBACKX" },
      { label: "DeploymentSafety" },
    ],
  },
  {
    id: "event-replay-and-my-reflux",
    slug: "event-replay-and-my-reflux",
    date: "Mar 25, 2026",
    title: "Rethinking Event Sourcing: Selective State Recovery with REFLUX",
    subtitle:
      "Why replaying every single historical event after a crash is compute waste, and how dependency-aware dead-write elimination achieves 40%-70% recovery speedups.",
    summary:
      "Why replaying every single historical event after a crash is a massive waste of compute, and how dependency-aware dead-write elimination achieves 40%-70% recovery speedups with provable state correctness.",
    tags: [
      { label: "EventSourcing" },
      { label: "REFLUX" },
      { label: "DistributedSystems" },
    ],
  },
  {
    id: "whatsapp-template-creation-approval-automation",
    slug: "whatsapp-template-creation-approval-automation",
    date: "Mar 20, 2026",
    title: "WhatsApp Template Creation & Approval Automation System",
    subtitle:
      "Automating Meta Resumable Media Uploads, handle generation, and Carousel message template submission for WhatsApp Business Platform.",
    summary:
      "Automating Meta Resumable Media Uploads, handle generation, and Carousel message template submission for WhatsApp Business Platform via Meta Graph API.",
    tags: [
      { label: "MetaGraphAPI" },
      { label: "WhatsApp" },
      { label: "Automation" },
    ],
  },
  {
    id: "sending-whatsapp-templates-meta-graph-api",
    slug: "sending-whatsapp-templates-meta-graph-api",
    date: "Mar 18, 2026",
    title: "Sending WhatsApp Templates via Meta Graph API",
    subtitle:
      "Production backend architecture for assembling dynamic parameter components, payload structures, and sending templated messages with webhooks.",
    summary:
      "Production backend architecture for assembling dynamic parameter components, payload structures, and sending templated messages with webhooks.",
    tags: [
      { label: "MetaGraphAPI" },
      { label: "WhatsApp" },
      { label: "Messaging" },
    ],
  },
  {
    id: "whatsapp-ai-chatbot-integration",
    slug: "whatsapp-ai-chatbot-integration",
    date: "Mar 15, 2026",
    title: "WhatsApp AI Chatbot Integration Architecture",
    subtitle:
      "Building a real-time event-driven WhatsApp AI assistant connecting Meta Webhooks, LLM agents, vector search RAG, and session state engines.",
    summary:
      "Building a real-time event-driven WhatsApp AI assistant connecting Meta Webhooks, LLM agents, vector search RAG, and session state engines.",
    tags: [
      { label: "WhatsApp" },
      { label: "AIChatbot" },
      { label: "LLM" },
    ],
  },
];

export default function BlogPage() {
  return (
    <DocBlogViewer
      type="blog"
      siteName="Om Ghante"
      badgeLabel="Blog"
      categoryLabel="WRITING"
      itemsGroupLabel="ARTICLES"
      overviewTitle="Notes from building"
      overviewSubtitle="Ideas, experiments, and lessons from building software and exploring the systems behind it."
      sectionTitle="Recent blog posts"
      sectionSubtitle="Long-form essays I have written recently."
      archiveLabel="Full archive →"
      backHref="/"
      backLabel="All posts"
      items={blogPosts}
    />
  );
}
