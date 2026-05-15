export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      tenants: {
        Row: {
          id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          created_at?: string;
        };
      };
      projects: {
        Row: {
          id: string;
          tenant_id: string;
          name: string;
          client_name: string;
          status: string;
          progress_percent: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          name: string;
          client_name: string;
          status?: string;
          progress_percent?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          name?: string;
          client_name?: string;
          status?: string;
          progress_percent?: number;
          created_at?: string;
        };
      };
      ai_actions: {
        Row: {
          id: string;
          tenant_id: string;
          project_id: string;
          workflow: string;
          title: string;
          payload: Json;
          status: string;
          requested_by: string;
          assigned_to: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          project_id: string;
          workflow: string;
          title: string;
          payload: Json;
          status?: string;
          requested_by: string;
          assigned_to: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          project_id?: string;
          workflow?: string;
          title?: string;
          payload?: Json;
          status?: string;
          requested_by?: string;
          assigned_to?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      document_chunks: {
        Row: {
          id: string;
          tenant_id: string;
          project_id: string;
          document_id: string;
          document_title: string;
          section: string;
          content: string;
          embedding: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          project_id: string;
          document_id: string;
          document_title: string;
          section: string;
          content: string;
          embedding?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          project_id?: string;
          document_id?: string;
          document_title?: string;
          section?: string;
          content?: string;
          embedding?: string | null;
          created_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: {
      match_document_chunks: {
        Args: {
          query_embedding: number[];
          match_count: number;
          filter_project_id?: string | null;
        };
        Returns: {
          id: string;
          document_title: string;
          section: string;
          content: string;
          similarity: number;
        }[];
      };
    };
    Enums: {
      ai_workflow:
        | "site-report"
        | "material-request"
        | "qaqc-issue"
        | "equipment-allocation"
        | "client-update"
        | "rag-search"
        | "realtime-chat";
      approval_status: "pending" | "approved" | "edited" | "rejected" | "sent";
    };
    CompositeTypes: Record<string, never>;
  };
};
