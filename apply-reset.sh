#!/bin/bash

echo "════════════════════════════════════════════════════════════════"
echo "  📦 COMPLETE DATABASE RESET - READY TO APPLY"
echo "════════════════════════════════════════════════════════════════"
echo ""
echo "This migration will:"
echo "  1. ❌ DROP all existing tables, functions, and triggers"
echo "  2. ✨ CREATE fresh schema optimized for Supabase Auth"
echo "  3. 🔒 SET UP Row Level Security policies"
echo "  4. ⚡ ADD automatic user profile creation"
echo ""
echo "⚠️  WARNING: This will DELETE ALL data in your database!"
echo ""
echo "────────────────────────────────────────────────────────────────"
echo "📍 To apply this migration:"
echo "────────────────────────────────────────────────────────────────"
echo ""
echo "1. Open Supabase SQL Editor:"
echo "   https://supabase.com/dashboard/project/zunrmmlztwhvhucejigf/sql/new"
echo ""
echo "2. Copy the SQL file:"
echo "   supabase/migrations/20260124000000_complete_reset.sql"
echo ""
echo "3. Paste into SQL Editor and click 'Run'"
echo ""
echo "────────────────────────────────────────────────────────────────"
echo "📊 Quick Stats:"
echo "────────────────────────────────────────────────────────────────"
echo ""

SQL_FILE="supabase/migrations/20260124000000_complete_reset.sql"

if [ -f "$SQL_FILE" ]; then
    LINES=$(wc -l < "$SQL_FILE")
    TABLES=$(grep -c "CREATE TABLE" "$SQL_FILE")
    POLICIES=$(grep -c "CREATE POLICY" "$SQL_FILE")
    TRIGGERS=$(grep -c "CREATE TRIGGER" "$SQL_FILE")
    
    echo "  📄 Total lines: $LINES"
    echo "  📋 Tables to create: $TABLES"
    echo "  🔒 RLS policies: $POLICIES"
    echo "  ⚡ Triggers: $TRIGGERS"
else
    echo "  ❌ Migration file not found!"
fi

echo ""
echo "════════════════════════════════════════════════════════════════"
echo ""
