-- Persistent, user-owned AI conversation history for Student Hub.

CREATE TABLE public.ai_conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL DEFAULT 'New chat'
        CHECK (char_length(trim(title)) BETWEEN 1 AND 120),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ai_conversations_id_user_id_key UNIQUE (id, user_id)
);

CREATE TABLE public.ai_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL
        CHECK (char_length(trim(content)) BETWEEN 1 AND 20000),
    model TEXT,
    context_shared BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ai_messages_conversation_owner_fkey
        FOREIGN KEY (conversation_id, user_id)
        REFERENCES public.ai_conversations (id, user_id)
        ON DELETE CASCADE
);

CREATE INDEX ai_conversations_user_updated_idx
    ON public.ai_conversations (user_id, updated_at DESC);

CREATE INDEX ai_messages_conversation_created_idx
    ON public.ai_messages (conversation_id, created_at ASC);

ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_messages ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.ai_conversations FROM anon, authenticated;
REVOKE ALL ON TABLE public.ai_messages FROM anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
    ON TABLE public.ai_conversations TO authenticated;
GRANT SELECT, INSERT
    ON TABLE public.ai_messages TO authenticated;

CREATE POLICY "Users can view their own AI conversations"
    ON public.ai_conversations FOR SELECT
    TO authenticated
    USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can create their own AI conversations"
    ON public.ai_conversations FOR INSERT
    TO authenticated
    WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update their own AI conversations"
    ON public.ai_conversations FOR UPDATE
    TO authenticated
    USING ((SELECT auth.uid()) = user_id)
    WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete their own AI conversations"
    ON public.ai_conversations FOR DELETE
    TO authenticated
    USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can view messages in their own AI conversations"
    ON public.ai_messages FOR SELECT
    TO authenticated
    USING (
        (SELECT auth.uid()) = user_id
        AND EXISTS (
            SELECT 1
            FROM public.ai_conversations AS conversation
            WHERE conversation.id = ai_messages.conversation_id
              AND conversation.user_id = (SELECT auth.uid())
        )
    );

CREATE POLICY "Users can add messages to their own AI conversations"
    ON public.ai_messages FOR INSERT
    TO authenticated
    WITH CHECK (
        (SELECT auth.uid()) = user_id
        AND EXISTS (
            SELECT 1
            FROM public.ai_conversations AS conversation
            WHERE conversation.id = ai_messages.conversation_id
              AND conversation.user_id = (SELECT auth.uid())
        )
    );

-- Keep the conversation list ordered by its most recent message.
-- This invoker-rights trigger updates only the parent row owned by the caller.
CREATE FUNCTION public.set_ai_conversation_updated_at_from_message()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    UPDATE public.ai_conversations
       SET updated_at = pg_catalog.now()
     WHERE id = NEW.conversation_id
       AND user_id = NEW.user_id;

    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.set_ai_conversation_updated_at_from_message()
    FROM PUBLIC, anon, authenticated;

CREATE TRIGGER ai_messages_update_conversation_timestamp
    AFTER INSERT ON public.ai_messages
    FOR EACH ROW
    EXECUTE FUNCTION public.set_ai_conversation_updated_at_from_message();
