-- RLS policies for trips feature

-- user_visits: visibility-gated
-- public: visible to all (is_public = true)
-- friends: visible only to mutual friends
-- private: visible only to owner

CREATE POLICY "user_visits public readable" ON public.user_visits FOR SELECT TO anon, authenticated
  USING (visibility = 'public' OR (visibility = 'friends' AND EXISTS (
    SELECT 1 FROM public.friendships
    WHERE ((requester_id = auth.uid() AND addressee_id = user_id) OR
           (requester_id = user_id AND addressee_id = auth.uid()))
    AND status = 'accepted'
  )));

-- place_saves (wishlist): visibility-gated
CREATE POLICY "place_saves public readable" ON public.place_saves FOR SELECT TO anon, authenticated
  USING (EXISTS (
    SELECT 1 FROM public.users u
    WHERE u.id = user_id AND (u.profile_visibility = 'public' OR
      EXISTS (
        SELECT 1 FROM public.friendships f
        WHERE ((f.requester_id = auth.uid() AND f.addressee_id = u.id) OR
               (f.requester_id = u.id AND f.addressee_id = auth.uid()))
        AND f.status = 'accepted'
      )
    )
  ));

-- friendship: already has policies from migration 00001, but ensure they cover the mutual check
-- (existing policies: "Users manage their own friendships" — authenticated only)

-- trips-related: we'll use a dedicated trips table if needed, but for now
-- we extend user_visits + place_saves with visibility columns already added.

