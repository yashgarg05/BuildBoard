import { Router } from 'express'
import { database } from '../config/database.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { generateUniqueUsername } from '../utils/username.js'

const router = Router()

router.post('/me', requireAuth, async (req, res, next) => {
  try {
    const { firebaseUid, email, emailVerified, displayName: tokenDisplayName } = req.authUser
    const providedDisplayName = typeof req.body?.displayName === 'string' ? req.body.displayName.trim() : ''
    const effectiveDisplayName =
      providedDisplayName || tokenDisplayName || (email ? email.split('@')[0] : 'Member')

    // Fast path: single JOIN lookup for returning users when nothing changed
    const [existingRows] = await database.execute(
      `SELECT u.id, u.firebase_uid, u.email, u.email_verified, u.created_at,
              up.profile_data
       FROM users u
       LEFT JOIN user_profiles up ON up.user_id = u.id
       WHERE u.firebase_uid = ?
       LIMIT 1`,
      [firebaseUid],
    )

    let user = existingRows[0] || null
    let profile = user?.profile_data ?? null

    if (
      !user ||
      user.email !== email ||
      Boolean(user.email_verified) !== Boolean(emailVerified)
    ) {
      await database.execute(
        `INSERT INTO users (firebase_uid, email, email_verified)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE email = VALUES(email), email_verified = VALUES(email_verified)`,
        [firebaseUid, email, emailVerified],
      )

      const [rows] = await database.execute(
        'SELECT id, firebase_uid, email, email_verified, created_at FROM users WHERE firebase_uid = ? LIMIT 1',
        [firebaseUid],
      )
      user = rows[0]

      if (!profile) {
        const [profileRows] = await database.execute(
          'SELECT profile_data FROM user_profiles WHERE user_id = ? LIMIT 1',
          [user.id],
        )
        profile = profileRows[0]?.profile_data || null
      }
    }

    const userId = user.id
    const safeUser = {
      id: user.id,
      firebase_uid: user.firebase_uid,
      email: user.email,
      email_verified: user.email_verified,
      created_at: user.created_at,
    }

    if (!profile) {
      // First-time sync: generate unique random username matching display name
      const uniqueUsername = await generateUniqueUsername(database, effectiveDisplayName, userId)

      const initialProfile = {
        displayName: effectiveDisplayName,
        username: uniqueUsername,
        handle: uniqueUsername,
        roles: [],
        interests: [],
        industries: [],
        technologies: [],
        testingDevices: [],
        feedbackFocus: [],
        participation: [],
        experienceLevel: '',
        availability: '',
        bio: '',
        location: '',
        website: '',
        github: '',
        twitter: '',
        linkedin: '',
        defaultLandingView: 'explore',
        reminderCadence: 'standard',
        notifyBuilderReplies: true,
        notifyHelpfulNotes: true,
        notifyWeeklyDigest: true,
        soundEffects: true,
        cardDensity: 'comfortable',
      }

      await database.execute(
        `INSERT INTO user_profiles (user_id, profile_data) VALUES (?, ?)`,
        [userId, JSON.stringify(initialProfile)],
      )
      profile = initialProfile
    } else {
      // Profile exists: ensure username is present and unique
      let needsUpdate = false
      let updatedProfile = { ...profile }

      if (!updatedProfile.username || typeof updatedProfile.username !== 'string' || !updatedProfile.username.trim()) {
        const uniqueUsername = await generateUniqueUsername(
          database,
          updatedProfile.displayName || effectiveDisplayName,
          userId,
        )
        updatedProfile.username = uniqueUsername
        updatedProfile.handle = uniqueUsername
        needsUpdate = true
      }

      if (providedDisplayName && (!updatedProfile.displayName || updatedProfile.displayName === email.split('@')[0])) {
        updatedProfile.displayName = providedDisplayName
        needsUpdate = true
      }

      if (needsUpdate) {
        await database.execute(
          'UPDATE user_profiles SET profile_data = ? WHERE user_id = ?',
          [JSON.stringify(updatedProfile), userId],
        )
        profile = updatedProfile
      }
    }

    return res.json({
      user: {
        ...safeUser,
        displayName: profile.displayName || effectiveDisplayName,
        username: profile.username || '',
      },
    })
  } catch (error) {
    return next(error)
  }
})

export default router
