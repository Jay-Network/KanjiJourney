package com.jworks.kanjijourney.android.di

import com.jworks.kanjijourney.core.domain.UserSessionProvider
import com.jworks.kanjijourney.core.domain.model.UserLevel

/**
 * Every mode open for everyone: KanjiJourney has no purchases (the iPad did the same in 1.4.138). Every premium check
 * on Android reads getEffectiveLevel(), so this one wrapper opens Writing, Vocabulary, Camera, all grades and unlimited
 * questions. An admin still reads Admin, and the admin "view as" choice in Settings still wins.
 */
class AllModesOpen(private val inner: UserSessionProvider) : UserSessionProvider by inner {
    override fun getEffectiveLevel(): UserLevel =
        inner.getAdminOverrideLevel() ?: if (inner.isAdmin()) UserLevel.ADMIN else UserLevel.PREMIUM

    override fun isPremium(): Boolean = getEffectiveLevel() != UserLevel.FREE
}
