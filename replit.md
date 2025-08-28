# replit.md

## Overview

This is a modern massage spa management application built with React, TypeScript, and Express. The system allows staff to track massage services, manage customer records, and generate daily settlement reports. It features a clean, responsive interface for recording massage sessions with details like masseur, service type, duration, pricing, and payment methods.

The application currently uses local storage for data persistence but is architected to easily transition to a PostgreSQL database using Drizzle ORM. It includes a comprehensive UI component library built with Radix UI and styled with Tailwind CSS.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for fast development
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state and local React state for UI
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **Forms**: React Hook Form with Zod validation for type-safe form handling

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints with JSON responses
- **Development**: Hot reload with Vite middleware integration
- **Error Handling**: Centralized error middleware with structured responses

### Data Storage
- **Current**: Browser localStorage for client-side data persistence
- **Future**: PostgreSQL database with Drizzle ORM ready for migration
- **Schema**: Shared TypeScript types between client and server using Zod schemas
- **Migrations**: Drizzle Kit configured for database schema management

### Key Design Patterns
- **Monorepo Structure**: Client, server, and shared code in organized directories
- **Type Safety**: End-to-end TypeScript with Zod schema validation
- **Component Composition**: Radix UI headless components with custom styling
- **Storage Abstraction**: Interface-based storage layer for easy database migration
- **Form Management**: Declarative forms with automatic validation and error handling

### Data Models
- **MassageRecord**: Core entity with customer service details, pricing, and timestamps
- **Course Types**: Predefined massage services with duration-based pricing matrix
- **Payment Methods**: Cash, credit card, and QR code payment tracking
- **Settlement Data**: Daily aggregation of sales and payment breakdowns

## External Dependencies

### UI and Styling
- **@radix-ui/react-***: Headless UI components for accessibility and functionality
- **tailwindcss**: Utility-first CSS framework for styling
- **class-variance-authority**: Type-safe component variants
- **lucide-react**: Icon library for consistent iconography

### Forms and Validation
- **react-hook-form**: Performant forms with minimal re-renders
- **@hookform/resolvers**: Integration layer for validation libraries
- **zod**: TypeScript-first schema validation

### State Management
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Minimalist routing library

### Database and ORM
- **drizzle-orm**: TypeScript ORM for database operations
- **drizzle-kit**: Database migration and introspection tools
- **@neondatabase/serverless**: PostgreSQL database driver (configured but not active)

### Development Tools
- **vite**: Fast build tool and development server
- **typescript**: Static type checking
- **@replit/vite-plugin-***: Replit-specific development plugins

### Build and Deployment
- **esbuild**: Fast JavaScript bundler for production builds
- **tsx**: TypeScript execution for development
- **autoprefixer**: CSS vendor prefix management