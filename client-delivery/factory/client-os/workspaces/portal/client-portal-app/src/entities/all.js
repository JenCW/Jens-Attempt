// Entity exports - migrated from Base44 to Airtable/MCP
// This file provides compatibility for imports like: import { Client } from "@/entities/all"
import airtableClient from '@/api/airtableClient';

// Export entities from Airtable client
export const Client = airtableClient.entities.Client;
export const ProjectMilestone = airtableClient.entities.ProjectMilestone;
export const SocialPost = airtableClient.entities.SocialPost;
export const BrandAsset = airtableClient.entities.BrandAsset;
export const User = airtableClient.auth;

// Placeholder exports for entities not yet migrated (return empty data, no-op updates)
const noopUpdate = async () => ({});
const placeholderEntity = () => ({
  filter: async () => [],
  create: async (data) => ({ id: 'placeholder', ...data }),
  update: noopUpdate,
});
export const Annotation = placeholderEntity();
export const ContentRequest = placeholderEntity();
export const DeliverableVersion = placeholderEntity();
export const Message = placeholderEntity();
export const Notification = placeholderEntity();
export const OnboardingTask = placeholderEntity();
export const Report = placeholderEntity();
export const WebsiteComment = placeholderEntity();
export const WebsitePage = placeholderEntity();
