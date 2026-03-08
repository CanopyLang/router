# canopy/router

Type-safe bidirectional routing with guards, transition hooks, and TEA integration for Canopy SPAs.

## Overview

A single route definition produces both a URL parser and a URL printer, making it structurally impossible for them to diverge. Built on top of bidirectional route codecs inspired by PureScript's `routing-duplex`.

## Installation

```
canopy install canopy/router
```

## Quick Start

```canopy
import Router
import Router.Route as Route exposing (Route)
import Router.Guard as Guard


-- Define routes as a sum type
type AppRoute
    = Home
    | UserProfile String
    | UserPost String Int
    | NotFound


-- Define bidirectional codecs
homeRoute : Route ()
homeRoute =
    Route.top


userProfileRoute : Route String
userProfileRoute =
    Route.s "users" |> Route.slash Route.segment |> Route.map Tuple.second (\u -> ( (), u ))


userPostRoute : Route ( String, Int )
userPostRoute =
    Route.s "users"
        |> Route.slash Route.segment
        |> Route.slash (Route.s "posts")
        |> Route.slash Route.int
        |> Route.map (\( ( _, user ), ( _, postId ) ) -> ( user, postId ))
                     (\( user, postId ) -> ( ( (), user ), ( (), postId ) ))


-- Configure the router
routerConfig : Router.Config AppRoute Model Msg
routerConfig =
    { routes =
        [ Router.route homeRoute
            (\() -> Home)
            (\r -> case r of Home -> Just (); _ -> Nothing)
        , Router.route userProfileRoute
            UserProfile
            (\r -> case r of UserProfile u -> Just u; _ -> Nothing)
        , Router.route userPostRoute
            (\( u, p ) -> UserPost u p)
            (\r -> case r of UserPost u p -> Just ( u, p ); _ -> Nothing)
        ]
    , notFound = \_ -> NotFound
    , mode = Router.PathRouting
    , onRouteChange = RouteChanged
    }
```

## Modules

### Router.Route

Bidirectional route codecs. A single definition produces both a URL parser and printer.

**Primitives:**
- `s "literal"` - Match a literal path segment
- `segment` - Capture any path segment as a String
- `int` - Capture and parse an integer segment
- `float` - Capture and parse a float segment
- `top` - Match the root path

**Composition:**
- `slash` - Sequence two codecs: `s "users" |> slash segment`
- `map` - Bidirectional transformation: `map toB fromB codec`
- `oneOf` - Try multiple codecs in order
- `prefix` - Nest under a path prefix
- `lazy` - Handle recursive route definitions

**Query Parameters:**
- `queryParam "key" intParam` - Optional query parameter
- `requiredParam "key" stringParam` - Required query parameter
- Built-in param codecs: `stringParam`, `intParam`, `floatParam`, `boolParam`

**Fragments:**
- `withFragment` - Capture or emit URL fragments

**Running:**
- `parse codec "/users/alice"` - Parse a URL string
- `print codec "alice"` - Print a value to a URL string

### Router.Guard

Route guards that run before navigation completes.

- `requireAuth .isLoggedIn "/login"` - Redirect if predicate fails
- `check predicate` - Block if predicate fails
- `checkAsync guardFn` - Async guard (e.g., server-side session check)
- `allow` - Always allow navigation
- `all [guard1, guard2]` - Combine guards; first non-Allow wins

### Router.Builder

URL generation helpers.

- `toUrl codec value` - Generate a URL from a route value
- `toUrlWithParams codec value [("key", "val")]` - With extra query params
- `fromUrl url` - Convert `Url.Url` to `RouteParts`

### Router (main module)

TEA integration for the router.

**Configuration:**
- `route codec toRoute fromRoute` - Create a route entry
- `withGuard guard entry` - Add a guard to a route
- `withOnEnter hook entry` - Fire callback after route loads
- `withOnLeave hook entry` - Fire callback when navigating away

**TEA:**
- `init config url key` - Initialize in your app's init
- `update config msg model appModel` - Handle in your app's update
- `subscriptions config model` - Wire into subscriptions

**Navigation:**
- `pushRoute codec value model` - Navigate programmatically
- `replaceRoute codec value model` - Navigate without history entry
- `link config codec value attrs children` - Generate an `<a>` element

**Querying:**
- `currentRoute model` - Get the current loaded route
- `isLoading model` - Check if a route is loading

## Routing Modes

- `PathRouting` - Uses pushState (clean URLs like `/users/alice`)
- `HashRouting` - Uses hash fragments (URLs like `/#/users/alice`)

## Route States

The router tracks route state through:
- `Loaded route` - Route is fully loaded and active
- `Loading route` - Route matched, guards are being checked
- `NotFound` - No route matched the URL
- `Blocked` - A guard blocked navigation

## Coverage

- Router.Route: 94%
- Router.Guard: 100%
- Router.Builder: 100%
- Router (TEA): 45% (ceiling due to browser-only runtime functions)
