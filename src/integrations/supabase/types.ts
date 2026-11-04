export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      business_billing: {
        Row: {
          billing_email: string | null
          business_id: string
          last_checkout_session_id: string | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
        }
        Insert: {
          billing_email?: string | null
          business_id: string
          last_checkout_session_id?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Update: {
          billing_email?: string | null
          business_id?: string
          last_checkout_session_id?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_billing_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_owners: {
        Row: {
          business_id: string
          claimed_at: string | null
          owner_email: string | null
          owner_name: string | null
          owner_phone: string | null
          updated_at: string
        }
        Insert: {
          business_id: string
          claimed_at?: string | null
          owner_email?: string | null
          owner_name?: string | null
          owner_phone?: string | null
          updated_at?: string
        }
        Update: {
          business_id?: string
          claimed_at?: string | null
          owner_email?: string | null
          owner_name?: string | null
          owner_phone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_owners_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      businesses: {
        Row: {
          address: string
          category: Database["public"]["Enums"]["business_category"]
          claimed_at: string | null
          created_at: string
          description: string
          email: string | null
          facebook_url: string | null
          featured: boolean
          gallery: Json | null
          google_last_synced_at: string | null
          google_maps_url: string | null
          google_photo_url: string | null
          google_place_id: string | null
          google_rating: number | null
          google_reviews: Json | null
          google_reviews_url: string | null
          id: string
          image: string
          instagram: string | null
          is_founding_member: boolean
          latitude: number | null
          logo_url: string | null
          longitude: number | null
          name: string
          offers: string | null
          opening_hours: Json | null
          owner_email: string | null
          owner_name: string | null
          owner_phone: string | null
          phone: string | null
          plan: string
          plan_current_period_end: string | null
          plan_interval: string | null
          plan_override: boolean
          plan_status: string | null
          review_count: number | null
          slug: string
          tags: Database["public"]["Enums"]["business_tag"][] | null
          tiktok_url: string | null
          town: string
          tripadvisor_rating: number | null
          tripadvisor_url: string | null
          updated_at: string
          verified: boolean
          views: number
          website: string | null
        }
        Insert: {
          address: string
          category: Database["public"]["Enums"]["business_category"]
          claimed_at?: string | null
          created_at?: string
          description: string
          email?: string | null
          facebook_url?: string | null
          featured?: boolean
          gallery?: Json | null
          google_last_synced_at?: string | null
          google_maps_url?: string | null
          google_photo_url?: string | null
          google_place_id?: string | null
          google_rating?: number | null
          google_reviews?: Json | null
          google_reviews_url?: string | null
          id?: string
          image: string
          instagram?: string | null
          is_founding_member?: boolean
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          name: string
          offers?: string | null
          opening_hours?: Json | null
          owner_email?: string | null
          owner_name?: string | null
          owner_phone?: string | null
          phone?: string | null
          plan?: string
          plan_current_period_end?: string | null
          plan_interval?: string | null
          plan_override?: boolean
          plan_status?: string | null
          review_count?: number | null
          slug: string
          tags?: Database["public"]["Enums"]["business_tag"][] | null
          tiktok_url?: string | null
          town?: string
          tripadvisor_rating?: number | null
          tripadvisor_url?: string | null
          updated_at?: string
          verified?: boolean
          views?: number
          website?: string | null
        }
        Update: {
          address?: string
          category?: Database["public"]["Enums"]["business_category"]
          claimed_at?: string | null
          created_at?: string
          description?: string
          email?: string | null
          facebook_url?: string | null
          featured?: boolean
          gallery?: Json | null
          google_last_synced_at?: string | null
          google_maps_url?: string | null
          google_photo_url?: string | null
          google_place_id?: string | null
          google_rating?: number | null
          google_reviews?: Json | null
          google_reviews_url?: string | null
          id?: string
          image?: string
          instagram?: string | null
          is_founding_member?: boolean
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          name?: string
          offers?: string | null
          opening_hours?: Json | null
          owner_email?: string | null
          owner_name?: string | null
          owner_phone?: string | null
          phone?: string | null
          plan?: string
          plan_current_period_end?: string | null
          plan_interval?: string | null
          plan_override?: boolean
          plan_status?: string | null
          review_count?: number | null
          slug?: string
          tags?: Database["public"]["Enums"]["business_tag"][] | null
          tiktok_url?: string | null
          town?: string
          tripadvisor_rating?: number | null
          tripadvisor_url?: string | null
          updated_at?: string
          verified?: boolean
          views?: number
          website?: string | null
        }
        Relationships: []
      }
      listing_submissions: {
        Row: {
          address: string | null
          admin_notes: string | null
          business_id: string | null
          business_name: string
          category: string | null
          contact_email: string
          contact_name: string
          contact_phone: string | null
          contact_role: string | null
          created_at: string
          description: string | null
          email: string | null
          facebook: string | null
          id: string
          instagram: string | null
          phone: string | null
          proof: string | null
          requested_interval: string | null
          requested_tier: string | null
          reviewed_at: string | null
          status: string
          submission_type: string
          town: string
          website: string | null
        }
        Insert: {
          address?: string | null
          admin_notes?: string | null
          business_id?: string | null
          business_name: string
          category?: string | null
          contact_email: string
          contact_name: string
          contact_phone?: string | null
          contact_role?: string | null
          created_at?: string
          description?: string | null
          email?: string | null
          facebook?: string | null
          id?: string
          instagram?: string | null
          phone?: string | null
          proof?: string | null
          requested_interval?: string | null
          requested_tier?: string | null
          reviewed_at?: string | null
          status?: string
          submission_type?: string
          town?: string
          website?: string | null
        }
        Update: {
          address?: string | null
          admin_notes?: string | null
          business_id?: string | null
          business_name?: string
          category?: string | null
          contact_email?: string
          contact_name?: string
          contact_phone?: string | null
          contact_role?: string | null
          created_at?: string
          description?: string | null
          email?: string | null
          facebook?: string | null
          id?: string
          instagram?: string | null
          phone?: string | null
          proof?: string | null
          requested_interval?: string | null
          requested_tier?: string | null
          reviewed_at?: string | null
          status?: string
          submission_type?: string
          town?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_submissions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_subscribers: {
        Row: {
          email: string
          id: string
          is_active: boolean
          subscribed_at: string
        }
        Insert: {
          email: string
          id?: string
          is_active?: boolean
          subscribed_at?: string
        }
        Update: {
          email?: string
          id?: string
          is_active?: boolean
          subscribed_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      founding_member_count: { Args: never; Returns: number }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      business_category:
        | "Café"
        | "Restaurant"
        | "Barbers"
        | "Beauty"
        | "Retail"
        | "Trades"
        | "Kids Activities"
        | "Services"
        | "Gyms & Fitness"
        | "Sport Clubs"
        | "Hairdressers"
        | "IT & Technology"
        | "Hotels & Accommodation"
        | "Health & Wellbeing"
        | "Pubs & Bars"
        | "Pets"
        | "Weddings & Events"
        | "Garages"
        | "Cleaning"
        | "Professional Services"
        | "Dentists & Opticians"
        | "Takeaways"
      business_tag:
        | "Independent"
        | "Family-run"
        | "Local favourite"
        | "Hidden gem"
        | "Award-winning"
        | "Eco-friendly"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
      business_category: [
        "Café",
        "Restaurant",
        "Barbers",
        "Beauty",
        "Retail",
        "Trades",
        "Kids Activities",
        "Services",
        "Gyms & Fitness",
        "Sport Clubs",
        "Hairdressers",
        "IT & Technology",
        "Hotels & Accommodation",
        "Health & Wellbeing",
        "Pubs & Bars",
        "Pets",
        "Weddings & Events",
        "Garages",
        "Cleaning",
        "Professional Services",
        "Dentists & Opticians",
        "Takeaways",
      ],
      business_tag: [
        "Independent",
        "Family-run",
        "Local favourite",
        "Hidden gem",
        "Award-winning",
        "Eco-friendly",
      ],
    },
  },
} as const
